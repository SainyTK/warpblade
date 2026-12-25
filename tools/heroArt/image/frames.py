from dataclasses import dataclass
from pathlib import Path

import numpy as np
from PIL import Image

from constants import COLS, OPAQUE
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

    def scale(self, stand_height: int) -> float | None:
        if self.sheet.measure is None:
            return None
        names = self.sheet.frames
        heights = [self.bodies[names.index(n)].height for n in self.sheet.measure.frames]
        return stand_height * self.sheet.measure.ratio / float(np.mean(heights))

    def area(self) -> float:
        solid = self.rgba[..., 3] >= OPAQUE
        return float(np.median([(m & solid).sum() for m in self.masks]))

    def floor(self, index: int) -> int:
        row = index // COLS
        names = self.sheet.frames
        grounded = [i for i in range(row * COLS, row * COLS + COLS) if names[i] in self.sheet.grounded]
        if names[index] not in self.sheet.grounded or not grounded:
            return self.bodies[index].bottom
        return max(self.bodies[i].bottom for i in grounded)

    def frames(self, scale: float) -> list[Frame]:
        out: list[Frame] = []
        for index, name in enumerate(self.sheet.frames):
            anchor = (self.bodies[index].hip_x, float(self.floor(index)))
            small, gx, gy = shrink(self.rgba, self.masks[index], anchor, scale)
            out.append(Frame(name=name, image=harden(small), anchor_x=gx, anchor_y=gy))
        return out


def cut_sheet(path: Path, sheet: Sheet) -> CutSheet:
    rgba = chroma_key(np.asarray(Image.open(path).convert("RGB")))
    masks = cut_cells(rgba)
    if len(sheet.frames) != len(masks):
        raise ValueError(f"{sheet.name} names {len(sheet.frames)} frames but the picture holds {len(masks)}")
    return CutSheet(sheet=sheet, rgba=rgba, masks=masks, bodies=[measure_body(m) for m in masks])
