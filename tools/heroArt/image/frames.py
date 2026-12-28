from dataclasses import dataclass
from pathlib import Path

import numpy as np
from PIL import Image

from constants import COLS, OPAQUE
from gait import Planted, figure_ratio, place, plant
from image.cut import cut_cells
from image.key import chroma_key
from image.measure import Body, measure_body
from image.pixelate import harden, shrink
from models import Sheet


@dataclass(frozen=True)
class Frame:
    name: str
    image: Image.Image
    anchor_x: int
    anchor_y: int


@dataclass(frozen=True)
class CutSheet:
    sheet: Sheet
    rgba: np.ndarray
    masks: list[np.ndarray]
    bodies: list[Body]
    planted: Planted | None = None

    def scale(self, stand_height: int) -> float | None:
        if self.sheet.measure is None:
            return None
        names = self.sheet.frames
        heights = [self.bodies[names.index(n)].height for n in self.sheet.measure.frames]
        return stand_height * self.sheet.measure.ratio / float(np.mean(heights))

    def solid(self) -> list[np.ndarray]:
        return [m & (self.rgba[..., 3] >= OPAQUE) for m in self.masks]

    def size_beside(self, run: "CutSheet") -> float:
        if run.planted is None:
            raise ValueError(f"{run.sheet.name} is not a run")
        return figure_ratio(run.planted.face, self.rgba, self.solid())

    def area(self) -> float:
        solid = self.rgba[..., 3] >= OPAQUE
        figures = [
            (m & solid).sum()
            for m, name in zip(self.masks, self.sheet.frames, strict=True)
            if name not in self.sheet.items
        ]
        return float(np.median(figures))

    def anchor(self, index: int) -> tuple[float, float]:
        if self.sheet.frames[index] in self.sheet.items:
            rows, cols = np.nonzero(self.masks[index])
            return (float(cols.min() + cols.max()) / 2, float(rows.min() + rows.max()) / 2)
        return (self.bodies[index].hip_x, float(self.floor(index)))

    def floor(self, index: int) -> int:
        row = index // COLS
        names = self.sheet.frames
        grounded = [i for i in range(row * COLS, row * COLS + COLS) if names[i] in self.sheet.grounded]
        if names[index] not in self.sheet.grounded or not grounded:
            return self.bodies[index].bottom
        return max(self.bodies[i].bottom for i in grounded)

    def planted_frames(self, planted: Planted, scale: float) -> list[Frame]:
        out: list[Frame] = []
        for name, layer in zip(self.sheet.frames, planted.layers, strict=True):
            small, gx, gy = shrink(layer, layer[..., 3] > 0, planted.anchor, scale)
            out.append(Frame(name=name, image=harden(small), anchor_x=gx, anchor_y=gy))
        return out

    def frames(self, scale: float) -> list[Frame]:
        if self.planted:
            return self.planted_frames(self.planted, scale)
        out: list[Frame] = []
        for index, name in enumerate(self.sheet.frames):
            small, gx, gy = shrink(self.rgba, self.masks[index], self.anchor(index), scale)
            out.append(Frame(name=name, image=harden(small), anchor_x=gx, anchor_y=gy))
        return out


def planted_of(sheet: Sheet, rgba: np.ndarray, masks: list[np.ndarray]) -> Planted | None:
    if sheet.gait is None:
        return None
    return (
        plant(sheet.gait, sheet.board(), rgba, masks)
        if sheet.cycle
        else place(sheet.moments, sheet.board(), rgba, masks)
    )


def cut_sheet(path: Path, sheet: Sheet) -> CutSheet:
    rgba = chroma_key(np.asarray(Image.open(path).convert("RGB")))
    masks = cut_cells(rgba, sheet.grid)
    if len(sheet.frames) != len(masks):
        raise ValueError(f"{sheet.name} names {len(sheet.frames)} frames but the picture holds {len(masks)}")
    return CutSheet(
        sheet=sheet,
        rgba=rgba,
        masks=masks,
        bodies=[measure_body(m) for m in masks],
        planted=planted_of(sheet, rgba, masks),
    )
