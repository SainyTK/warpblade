import numpy as np
from scipy import ndimage

from constants import DESPILL_BAND, KEY_CLEAR, KEY_OPAQUE, PURE_GREEN


def chroma_key(rgb: np.ndarray) -> np.ndarray:
    colour = rgb.astype(np.float32)
    red, green, blue = colour[..., 0], colour[..., 1], colour[..., 2]
    greenness = green - np.maximum(red, blue)
    alpha = np.clip((KEY_CLEAR - greenness) / (KEY_CLEAR - KEY_OPAQUE), 0.0, 1.0)
    alpha[green < 120] = 1.0
    near_edge = ndimage.distance_transform_edt(alpha >= 1.0) <= DESPILL_BAND
    spill = (near_edge & (greenness > 0)) | (greenness > PURE_GREEN * green)
    colour[..., 1] = np.where(spill, np.maximum(red, blue), green)
    return np.dstack([colour, alpha * 255.0]).astype(np.float32)
