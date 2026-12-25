import numpy as np
from scipy import ndimage

from constants import BODY_SHARE, COLS, OPAQUE, ROWS, SPECK_AREA

EIGHT = np.ones((3, 3), dtype=bool)


def box_gap(a: tuple[slice, slice], b: tuple[slice, slice]) -> float:
    dy = max(a[0].start - b[0].stop, b[0].start - a[0].stop, 0)
    dx = max(a[1].start - b[1].stop, b[1].start - a[1].stop, 0)
    return float(np.hypot(dx, dy))


def cell_of(centre: tuple[float, float], shape: tuple[int, ...]) -> int:
    row = min(int(centre[0] / shape[0] * ROWS), ROWS - 1)
    col = min(int(centre[1] / shape[1] * COLS), COLS - 1)
    return row * COLS + col


def cut_cells(rgba: np.ndarray) -> list[np.ndarray]:
    alpha = rgba[..., 3]
    labels, count = ndimage.label(alpha >= OPAQUE, structure=EIGHT)
    ids = np.arange(1, count + 1)
    areas = ndimage.sum_labels(np.ones_like(alpha), labels, ids)
    centres = ndimage.center_of_mass(np.ones_like(alpha), labels, ids)
    boxes = ndimage.find_objects(labels)
    bodies = [i for i in range(count) if areas[i] >= BODY_SHARE * areas.max()]
    owner = {i: cell_of(centres[i], alpha.shape) for i in bodies}
    for i in range(count):
        if i in owner or areas[i] < SPECK_AREA:
            continue
        nearest = min(bodies, key=lambda b, i=i: box_gap(boxes[i], boxes[b]))
        owner[i] = owner[nearest]
    cells: list[np.ndarray] = []
    for cell in range(COLS * ROWS):
        members = [i + 1 for i, c in owner.items() if c == cell]
        if not members:
            raise ValueError(f"Cell {cell + 1} holds no figure")
        solid = np.isin(labels, members)
        cells.append(ndimage.binary_dilation(solid, iterations=2) & (alpha > 0))
    return cells
