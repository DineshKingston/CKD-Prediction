import cv2
import numpy as np
from skimage.segmentation import slic, mark_boundaries
from skimage.filters import threshold_otsu, gaussian
from skimage.morphology import (
    remove_small_holes,
    remove_small_objects,
    binary_closing,
    disk,
)


# ── Constants (mirrored from ckd.ipynb) ────────────────────────────────────
N_SUPERPIXELS   = 200
XY_WEIGHT       = 0.1
MIN_CLUSTER_SIZE = 3


def detect_abnormality(image: np.ndarray) -> dict:
    """
    End-to-end abnormality detection pipeline.
    Combines SLIC superpixels + Otsu thresholding + morphological cleanup.

    Args:
        image: BGR numpy array (uint8)

    Returns:
        dict with keys:
          segmented_image   – SLIC boundary overlay (RGB uint8)
          binary_mask       – cleaned binary anomaly mask (uint8 0/255)
          heatmap_image     – Jet heatmap superimposed on original (BGR uint8)
          abnormal_detected – bool
          abnormal_area     – pixel count of anomaly region
          n_superpixels     – number of SLIC segments found
          coverage_ratio    – fraction of image covered by anomaly
    """
    # ── 1. SLIC superpixel segmentation ────────────────────────────────────
    segments = slic(
        image,
        n_segments=N_SUPERPIXELS,
        compactness=10,
        sigma=1,
        start_label=1,
    )
    segmented_img = mark_boundaries(image, segments)
    segmented_img = (segmented_img * 255).astype(np.uint8)

    # ── 2. Otsu thresholding on grayscale ──────────────────────────────────
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    smoothed_gray = gaussian(gray.astype(float) / 255.0, sigma=1.0)
    thresh = threshold_otsu(smoothed_gray)
    binary = smoothed_gray > thresh

    # ── 3. Morphological cleanup (from ckd.ipynb) ──────────────────────────
    binary = remove_small_objects(binary, min_size=64)
    binary = remove_small_holes(binary, area_threshold=64)
    binary = binary_closing(binary, disk(3))

    # Convert to uint8 mask
    mask_img = (binary * 255).astype(np.uint8)

    # ── 4. Heatmap generation (Gaussian blur → COLORMAP_JET) ───────────────
    smoothed = cv2.GaussianBlur(gray, (15, 15), 0)
    heatmap  = cv2.applyColorMap(smoothed, cv2.COLORMAP_JET)
    heatmap_superimposed = cv2.addWeighted(image, 0.6, heatmap, 0.4, 0)

    # ── 5. Metrics ─────────────────────────────────────────────────────────
    total_pixels   = gray.shape[0] * gray.shape[1]
    abnormal_area  = int(np.sum(binary))
    coverage_ratio = abnormal_area / total_pixels

    # Threshold: anomaly if >5 % of image is highlighted
    abnormal_detected = coverage_ratio > 0.05

    return {
        "segmented_image":   segmented_img,          # RGB uint8
        "binary_mask":       mask_img,               # uint8 0/255
        "heatmap_image":     heatmap_superimposed,   # BGR uint8
        "abnormal_detected": bool(abnormal_detected),
        "abnormal_area":     abnormal_area,
        "n_superpixels":     int(segments.max()),
        "coverage_ratio":    float(coverage_ratio),
    }


def extract_superpixel_features(image: np.ndarray, segments: np.ndarray) -> np.ndarray:
    """
    Compute mean colour + spatial centroid features per superpixel.
    Returns array of shape (n_segments, 5):  [R, G, B, cx*XY_WEIGHT, cy*XY_WEIGHT]
    """
    h, w   = image.shape[:2]
    labels = np.unique(segments)
    feats  = []
    for lbl in labels:
        mask   = segments == lbl
        pixels = image[mask]                    # (n, 3)
        mean_c = pixels.mean(axis=0) / 255.0   # normalised RGB
        ys, xs = np.where(mask)
        cx = xs.mean() / w * XY_WEIGHT
        cy = ys.mean() / h * XY_WEIGHT
        feats.append([*mean_c, cx, cy])
    return np.array(feats, dtype=np.float32)