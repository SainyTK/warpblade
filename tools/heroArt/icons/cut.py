import numpy as np
from PIL import Image, ImageFilter

from constants import ICON_GUTTER_DARK, ICON_GUTTER_SEARCH, ICON_GUTTER_TRIM, ICON_INSET, ICON_SHARPEN, ICON_SIZE


def gutters(profile: np.ndarray, parts: int) -> list[int]:
    step = len(profile) / parts
    reach = int(step * ICON_GUTTER_SEARCH)
    cuts = [0]
    for i in range(1, parts):
        middle = int(i * step)
        window = profile[middle - reach : middle + reach]
        cuts.append(middle - reach + int(np.argmin(window)))
    return [*cuts, len(profile)]


def trim(light: np.ndarray) -> tuple[slice, slice]:
    def edges(profile: np.ndarray) -> slice:
        most = int(len(profile) * ICON_GUTTER_TRIM)
        lit = np.flatnonzero(profile > ICON_GUTTER_DARK)
        start = min(int(lit[0]), most) if lit.size else 0
        stop = max(int(lit[-1]) + 1, len(profile) - most) if lit.size else len(profile)
        return slice(start, stop)

    return edges(light.mean(axis=1)), edges(light.mean(axis=0))


def square(image: Image.Image) -> Image.Image:
    side = min(image.size)
    inset = int(side * ICON_INSET)
    left, top = (image.width - side) // 2 + inset, (image.height - side) // 2 + inset
    return image.crop((left, top, left + side - 2 * inset, top + side - 2 * inset))


def shrink(tile: Image.Image) -> Image.Image:
    radius, percent, threshold = ICON_SHARPEN
    small = tile.resize((ICON_SIZE, ICON_SIZE), Image.Resampling.BOX)
    return small.filter(ImageFilter.UnsharpMask(radius=radius, percent=percent, threshold=threshold))


def cut_icons(image: Image.Image, cols: int, rows: int) -> list[Image.Image]:
    rgb = image.convert("RGB")
    light = np.asarray(rgb.convert("L"), dtype=np.float32)
    xs, ys = gutters(light.mean(axis=0), cols), gutters(light.mean(axis=1), rows)
    out: list[Image.Image] = []
    for r in range(rows):
        for c in range(cols):
            box = light[ys[r] : ys[r + 1], xs[c] : xs[c + 1]]
            rs, cs = trim(box)
            tile = rgb.crop((xs[c] + cs.start, ys[r] + rs.start, xs[c] + cs.stop, ys[r] + rs.stop))
            out.append(shrink(square(tile)))
    return out
