import math
from pathlib import Path

import numpy as np
from PIL import Image

from constants import COLS, FOOT_BAND, OPAQUE, ROWS
from foe.data import Foe, FoeSheet
from image import Frame, chroma_key, cut_cells, harden, measure_body, shrink
from services import raw_accepted


def keyed(path: Path, key: str) -> np.ndarray:
    rgb = np.asarray(Image.open(path).convert("RGB"))
    if key == "green":
        return chroma_key(rgb)
    out = chroma_key(255 - rgb)
    out[..., :3] = 255 - out[..., :3]
    return out


def solid_box(mask: np.ndarray) -> tuple[int, int, int, int]:
    rows, cols = np.nonzero(mask)
    return int(cols.min()), int(rows.min()), int(cols.max()) + 1, int(rows.max()) + 1


class FoeCut:
    def __init__(self, foe: Foe, sheet: FoeSheet) -> None:
        self.foe = foe
        self.sheet = sheet
        self.rgba = keyed(raw_accepted(foe.folder, sheet.name), foe.key)
        self.masks = cut_cells(self.rgba, (COLS, ROWS))
        self.solid = [m & (self.rgba[..., 3] >= OPAQUE) for m in self.masks]
        self.bodies = [measure_body(m) for m in self.masks]

    def height(self) -> int:
        _, top, _, bottom = solid_box(self.solid[0])
        return bottom - top

    def area(self) -> float:
        return float(np.median([m.sum() for m in self.solid]))

    def anchor(self, index: int) -> tuple[float, float]:
        rows, cols = np.nonzero(self.solid[index])
        if self.foe.floats:
            return float(cols.mean()), float(rows.mean())
        if self.foe.rooted and self.sheet.frames[index] in self.foe.air:
            return float(cols.mean()), float(self.floor(index))
        if self.foe.rooted:
            left, _ = self.foot(index)
            first_left, first_right = self.foot(0)
            return left + (first_right - first_left) / 2, float(self.floor(index))
        return float(self.bodies[index].hip_x), float(self.floor(index))

    def foot(self, index: int) -> tuple[int, int]:
        left, top, right, bottom = solid_box(self.solid[index])
        low = self.solid[index][bottom - int((bottom - top) * FOOT_BAND) - 1 : bottom, left:right]
        cols = np.nonzero(low.any(axis=0))[0]
        return left + int(cols.min()), left + int(cols.max()) + 1

    def floor(self, index: int) -> int:
        row = index // COLS
        names = self.sheet.frames
        grounded = [i for i in range(row * COLS, row * COLS + COLS) if names[i] not in self.foe.air]
        lowest = max((solid_box(self.solid[i])[3] for i in grounded), default=None)
        own = solid_box(self.solid[index])[3]
        return own if lowest is None or names[index] in self.foe.air else lowest

    def frames(self, scale: float) -> list[Frame]:
        out: list[Frame] = []
        for index, name in enumerate(self.sheet.frames):
            small, gx, gy = shrink(self.rgba, self.masks[index], self.anchor(index), scale)
            out.append(Frame(name=name, image=harden(small), anchor_x=gx, anchor_y=gy))
        return out


def foe_frames(foe: Foe) -> list[Frame]:
    cuts = [FoeCut(foe, sheet) for sheet in foe.sheets]
    scale = foe.height / cuts[0].height()
    frames = cuts[0].frames(scale)
    for cut in cuts[1:]:
        frames += cut.frames(scale * math.sqrt(cuts[0].area() / cut.area()))
    return frames
