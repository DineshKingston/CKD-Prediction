import cv2
import numpy as np
import os

from skimage.segmentation import slic, mark_boundaries
from skimage.filters import threshold_otsu, gaussian
from skimage.morphology import (
    remove_small_holes,
    remove_small_objects,
    binary_closing,
    disk,
)


# ════════════════════════════════════════════════════════════════
#  SECTION 1 — Watershed Segmentation  (from ckd1.ipynb)
# ════════════════════════════════════════════════════════════════

def preprocess_image(image: np.ndarray) -> np.ndarray:
    """
    Grayscale + Otsu threshold.
    Returns binary mask (uint8).
    """
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    _, thresh = cv2.threshold(
        gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU
    )
    return thresh


def segment_kidney(image: np.ndarray) -> dict:
    """
    Watershed segmentation pipeline (ckd1.ipynb cells 4-9).

    Returns:
      watershed_image  – BGR image with green boundary lines
      markers          – labelled region array
      region_count     – number of detected foreground regions
    """
    thresh = preprocess_image(image)

    # Noise removal
    kernel  = np.ones((3, 3), np.uint8)
    opening = cv2.morphologyEx(thresh, cv2.MORPH_OPEN, kernel, iterations=2)

    # Sure background / foreground
    sure_bg      = cv2.dilate(opening, kernel, iterations=3)
    dist_tf      = cv2.distanceTransform(opening, cv2.DIST_L2, 5)
    _, sure_fg   = cv2.threshold(dist_tf, 0.7 * dist_tf.max(), 255, 0)
    sure_fg      = np.uint8(sure_fg)
    unknown      = cv2.subtract(sure_bg, sure_fg)

    # Marker labelling + watershed
    _, markers = cv2.connectedComponents(sure_fg)
    markers    = markers + 1
    markers[unknown == 255] = 0

    img_ws = image.copy()
    markers = cv2.watershed(img_ws, markers)
    img_ws[markers == -1] = [0, 255, 0]    # green boundary

    unique = np.unique(markers)
    region_count = len(unique[unique > 1])

    return {
        "watershed_image": img_ws,
        "markers":         markers,
        "region_count":    region_count,
    }


# ════════════════════════════════════════════════════════════════
#  SECTION 2 — SLIC + Heatmap  (from ckd.ipynb)
# ════════════════════════════════════════════════════════════════

def detect_abnormality(image: np.ndarray) -> dict:
    """
    SLIC superpixel clustering + Otsu abnormality detection (ckd.ipynb).

    Returns:
      segmented_image   – SLIC boundary overlay (RGB uint8)
      binary_mask       – cleaned binary anomaly mask (uint8 0/255)
      heatmap_image     – Jet heatmap superimposed on original (BGR uint8)
      abnormal_detected – bool
      abnormal_area     – pixel count of anomaly region
      coverage_ratio    – fraction of image covered by anomaly
      n_superpixels     – actual SLIC segments produced
    """
    # 1. SLIC superpixels
    segments     = slic(image, n_segments=200, compactness=10, sigma=1, start_label=1)
    segmented_img = mark_boundaries(image, segments)
    segmented_img = (segmented_img * 255).astype(np.uint8)

    # 2. Otsu thresholding
    gray     = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    smoothed = gaussian(gray.astype(float) / 255.0, sigma=1.0)
    thresh   = threshold_otsu(smoothed)
    binary   = smoothed > thresh

    # 3. Morphological cleanup
    binary = remove_small_objects(binary, min_size=64)
    binary = remove_small_holes(binary, area_threshold=64)
    binary = binary_closing(binary, disk(3))
    mask_img = (binary * 255).astype(np.uint8)

    # 4. Heatmap overlay
    blurred  = cv2.GaussianBlur(gray, (15, 15), 0)
    heatmap  = cv2.applyColorMap(blurred, cv2.COLORMAP_JET)
    overlay  = cv2.addWeighted(image, 0.6, heatmap, 0.4, 0)

    # 5. Metrics
    total           = gray.shape[0] * gray.shape[1]
    abnormal_area   = int(np.sum(binary))
    coverage_ratio  = abnormal_area / total

    return {
        "segmented_image":   segmented_img,
        "binary_mask":       mask_img,
        "heatmap_image":     overlay,
        "abnormal_detected": bool(coverage_ratio > 0.05),
        "abnormal_area":     abnormal_area,
        "coverage_ratio":    float(coverage_ratio),
        "n_superpixels":     int(segments.max()),
    }


# ════════════════════════════════════════════════════════════════
#  SECTION 3 — Main entry point called by backend/main.py
# ════════════════════════════════════════════════════════════════

def process_kidney_image(image_path: str, output_dir: str) -> tuple:
    """
    Full pipeline: load → segment → detect → save outputs.

    Args:
        image_path : absolute path to uploaded image
        output_dir : directory to write result images

    Returns:
        (result_dict, message_str)
        result_dict keys:
          abnormal_detected, abnormal_area, coverage_ratio,
          n_superpixels, watershed_regions,
          segmented_image_path, mask_image_path, heatmap_image_path
    """
    # ── Load ──────────────────────────────────────────────────────────────
    orig = cv2.imread(image_path)
    if orig is None:
        return None, f"Failed to load image: {image_path}"

    # ── Resize if too large (keeps processing fast) ────────────────────
    h, w = orig.shape[:2]
    if max(h, w) > 512:
        scale = 512 / max(h, w)
        orig  = cv2.resize(orig, (int(w * scale), int(h * scale)))

    # ── Run both pipelines ─────────────────────────────────────────────
    seg_result   = segment_kidney(orig)
    clust_result = detect_abnormality(orig)

    # ── Save outputs ───────────────────────────────────────────────────
    filename = os.path.basename(image_path)
    os.makedirs(output_dir, exist_ok=True)

    seg_path  = os.path.join(output_dir, f"segmented_{filename}")
    mask_path = os.path.join(output_dir, f"mask_{filename}")
    heat_path = os.path.join(output_dir, f"heatmap_{filename}")

    # segmented_image from SLIC is RGB → convert back to BGR for cv2.imwrite
    cv2.imwrite(seg_path,  cv2.cvtColor(clust_result["segmented_image"], cv2.COLOR_RGB2BGR))
    cv2.imwrite(mask_path, clust_result["binary_mask"])
    cv2.imwrite(heat_path, clust_result["heatmap_image"])

    return {
        "abnormal_detected":    clust_result["abnormal_detected"],
        "abnormal_area":        clust_result["abnormal_area"],
        "coverage_ratio":       round(clust_result["coverage_ratio"], 4),
        "n_superpixels":        clust_result["n_superpixels"],
        "watershed_regions":    seg_result["region_count"],
        "segmented_image_path": seg_path,
        "mask_image_path":      mask_path,
        "heatmap_image_path":   heat_path,
    }, "Success"