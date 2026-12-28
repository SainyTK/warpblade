import numpy as np
from scipy import ndimage

from constants import BODY_SHARE, OPAQUE, SPECK_AREA

EIGHT = np.ones((3, 3), dtype=bool)

Grid = tuple[int, int]


def cell_of(centre: tuple[float, float], shape: tuple[int, ...], grid: Grid) -> int:
    cols, rows = grid
    row = min(int(centre[0] / shape[0] * rows), rows - 1)
    col = min(int(centre[1] / shape[1] * cols), cols - 1)
    return row * cols + col


def loose_items(
    owner: dict[int, int],
    areas: np.ndarray,
    centres: list[tuple[float, float]],
    shape: tuple[int, ...],
    grid: Grid,
) -> list[int]:
    items: list[int] = []
    for cell in sorted(set(range(grid[0] * grid[1])) - set(owner.values())):
        inside = [i for i in range(len(areas)) if areas[i] >= SPECK_AREA and cell_of(centres[i], shape, grid) == cell]
        if inside:
            items.append(max(inside, key=lambda i: float(areas[i])))
    return items


def cut_cells(rgba: np.ndarray, grid: Grid) -> list[np.ndarray]:
    alpha = rgba[..., 3]
    labels, count = ndimage.label(alpha >= OPAQUE, structure=EIGHT)
    ids = np.arange(1, count + 1)
    areas = ndimage.sum_labels(np.ones_like(alpha), labels, ids)
    centres = ndimage.center_of_mass(np.ones_like(alpha), labels, ids)
    bodies = [i for i in range(count) if areas[i] >= BODY_SHARE * areas.max()]
    owner = {i: cell_of(centres[i], alpha.shape, grid) for i in bodies}
    bodies += loose_items(owner, areas, centres, alpha.shape, grid)
    owner |= {i: cell_of(centres[i], alpha.shape, grid) for i in bodies}
    reach = {b: ndimage.distance_transform_edt(labels != b + 1) for b in bodies}
    for i in range(count):
        if i in owner or areas[i] < SPECK_AREA:
            continue
        part = labels == i + 1
        owner[i] = owner[min(bodies, key=lambda b: float(reach[b][part].min()))]
    cells: list[np.ndarray] = []
    for cell in range(grid[0] * grid[1]):
        members = [i + 1 for i, c in owner.items() if c == cell]
        if not members:
            raise ValueError(f"Cell {cell + 1} holds no figure")
        solid = np.isin(labels, members)
        cells.append(ndimage.binary_dilation(solid, iterations=2) & (alpha > 0))
    return cells
