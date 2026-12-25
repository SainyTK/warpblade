import math

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

from constants import MAX_COLOURS, OPAQUE, OUTLINE, SHARPEN

FOUR = ndimage.generate_binary_structure(2, 1)


def shrink(
    rgba: np.ndarray, mask: np.ndarray, anchor: tuple[float, float], scale: float
) -> tuple[Image.Image, int, int]:
    ys, xs = np.nonzero(mask)
    ax, ay = anchor
    left, right = min(xs.min(), ax), max(xs.max() + 1, ax + 1)
    top, bottom = min(ys.min(), ay - 1), max(ys.max() + 1, ay)
    gx, gy = math.ceil((ax - left) * scale), math.ceil((ay - top) * scale)
    gw, gh = gx + math.ceil((right - ax) * scale), gy + math.ceil((bottom - ay) * scale)
    layer = rgba.copy()
    layer[~mask, 3] = 0
    margin = math.ceil(1 / scale)
    layer = np.pad(layer, ((margin, margin), (margin, margin), (0, 0)))
    ax, ay = ax + margin, ay + margin
    image = Image.fromarray(np.rint(layer).astype(np.uint8), "RGBA").convert("RGBa")
    box = (ax - gx / scale, ay - gy / scale, ax + (gw - gx) / scale, ay + (gh - gy) / scale)
    return image.resize((gw, gh), Image.Resampling.BOX, box=box).convert("RGBA"), gx, gy


def harden(image: Image.Image) -> Image.Image:
    radius, percent, threshold = SHARPEN
    rgb = image.convert("RGB").filter(ImageFilter.UnsharpMask(radius=radius, percent=percent, threshold=threshold))
    solid = np.asarray(image)[..., 3] >= OPAQUE
    out = np.dstack([np.asarray(rgb), np.where(solid, 255, 0).astype(np.uint8)])
    out[~solid, :3] = 0
    return Image.fromarray(out, "RGBA")


def form_palette(images: list[Image.Image]) -> Image.Image:
    pixels = [np.asarray(i)[np.asarray(i)[..., 3] > 0][:, :3] for i in images]
    strip = np.concatenate(pixels)[None, :, :]
    return Image.fromarray(strip, "RGB").quantize(
        colors=MAX_COLOURS - 1, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE
    )


def finish(image: Image.Image, palette: Image.Image) -> Image.Image:
    rgb = np.asarray(image.convert("RGB").quantize(palette=palette, dither=Image.Dither.NONE).convert("RGB"))
    solid = np.pad(np.asarray(image)[..., 3] > 0, 1)
    colour = np.pad(rgb, ((1, 1), (1, 1), (0, 0)))
    rim = ndimage.binary_dilation(solid, structure=FOUR) & ~solid
    colour[rim] = OUTLINE
    alpha = np.where(solid | rim, 255, 0).astype(np.uint8)
    return Image.fromarray(np.dstack([colour, alpha]), "RGBA")
