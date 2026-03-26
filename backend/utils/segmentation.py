import cv2
import numpy as np


def preprocess_image(image: np.ndarray) -> np.ndarray:
    """
    Convert to grayscale and apply Otsu thresholding.
    Returns binary mask ready for segmentation.
    """
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    return thresh


def segment_kidney(image: np.ndarray) -> dict:
    """
    Full watershed segmentation pipeline from ckd1.ipynb.
    Returns segmented image, markers, and detected region info.
    """
    thresh = preprocess_image(image)

    # Noise removal (morphological opening)
    kernel = np.ones((3, 3), np.uint8)
    opening = cv2.morphologyEx(thresh, cv2.MORPH_OPEN, kernel, iterations=2)

    # Sure background via dilation
    sure_bg = cv2.dilate(opening, kernel, iterations=3)

    # Sure foreground via distance transform
    dist_transform = cv2.distanceTransform(opening, cv2.DIST_L2, 5)
    _, sure_fg = cv2.threshold(dist_transform, 0.7 * dist_transform.max(), 255, 0)
    sure_fg = np.uint8(sure_fg)

    # Unknown region
    unknown = cv2.subtract(sure_bg, sure_fg)

    # Marker labelling
    _, markers = cv2.connectedComponents(sure_fg)
    markers = markers + 1
    markers[unknown == 255] = 0

    # Watershed
    watershed_img = image.copy()
    markers_out = cv2.watershed(watershed_img, markers)
    watershed_img[markers_out == -1] = [0, 255, 0]   # boundaries in green

    # Compute detected region count
    unique_labels = np.unique(markers_out)
    region_count = len(unique_labels[unique_labels > 1])  # exclude background=1

    return {
        "watershed_image": watershed_img,
        "markers": markers_out,
        "region_count": region_count,
        "dist_transform": dist_transform,
    }


def extract_roi(image: np.ndarray, markers: np.ndarray) -> np.ndarray:
    """
    Extract the dominant foreground region from watershed markers.
    """
    roi_mask = np.zeros(image.shape[:2], dtype=np.uint8)
    roi_mask[markers > 1] = 255
    roi = cv2.bitwise_and(image, image, mask=roi_mask)
    return roi