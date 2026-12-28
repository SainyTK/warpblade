import numpy as np
from PIL import Image

HALF = 2
FACE = 86
MISS = 90.0
COARSE = np.arange(0.76, 1.33, 0.06)
FINE = np.arange(-0.05, 0.051, 0.01)

Spot = tuple[float, int, int]


def layered(rgba: np.ndarray, solid: np.ndarray) -> np.ndarray:
    return np.dstack([rgba[..., :3], solid * 255]).astype(np.uint8)


def face_of(rgba: np.ndarray, solid: np.ndarray, centre: tuple[float, float]) -> Image.Image:
    left, top = round(centre[0]) - FACE // 2, round(centre[1]) - FACE // 2
    return Image.fromarray(layered(rgba, solid)[top : top + FACE, left : left + FACE], "RGBA")


def best_spot(face: Image.Image, figure: np.ndarray, size: float, near: Spot | None) -> Spot:
    side = round(FACE / HALF * size)
    small = np.asarray(face.resize((side, side), Image.Resampling.BOX)).astype(np.float32)
    mask = small[..., 3] > 127
    look = small[mask][:, :3]
    rows, cols = range(0, figure.shape[0] - side, 2), range(0, figure.shape[1] - side, 2)
    if near is not None:
        rows = range(max(near[1] - 4, 0), min(near[1] + 5, figure.shape[0] - side))
        cols = range(max(near[2] - 4, 0), min(near[2] + 5, figure.shape[1] - side))
    best: Spot = (MISS, 0, 0)
    for y in rows:
        for x in cols:
            under = figure[y : y + side, x : x + side][mask]
            gap = np.abs(under[:, :3] - look).mean(axis=1).clip(0, MISS)
            miss = float(np.where(under[:, 3] > 127, gap, MISS).mean())
            best = min(best, (miss, y, x))
    return best


def head_ratio(face: Image.Image, rgba: np.ndarray, solid: np.ndarray) -> float:
    rows, cols = np.nonzero(solid)
    bottom = rows.min() + round((rows.max() - rows.min()) * 0.72)
    figure = layered(rgba, solid)[rows.min() : bottom, cols.min() : cols.max() + 1].astype(np.float32)
    figure = np.pad(figure, ((12, 12), (12, 12), (0, 0)))[::HALF, ::HALF]
    size, spot = min(((s, best_spot(face, figure, s, None)) for s in COARSE), key=lambda found: found[1][0])
    return float(min((size + d for d in FINE), key=lambda s: best_spot(face, figure, s, spot)[0]))


def figure_ratio(face: Image.Image, rgba: np.ndarray, solid: list[np.ndarray]) -> float:
    return float(np.median([head_ratio(face, rgba, solid[i]) for i in (0, len(solid) // 2, len(solid) - 1)]))
