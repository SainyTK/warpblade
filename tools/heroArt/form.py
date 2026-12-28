import math
from dataclasses import dataclass

from PIL import Image

from constants import KEY_SHEET, RUN, UNPACKED
from image import CutSheet, Frame, cut_sheet, finish, form_palette
from models import Sheet, load_hero, load_sheet, sheet_names
from services import accepted


@dataclass(frozen=True)
class FormFrames:
    frames: list[Frame]
    key: list[Frame]
    scales: dict[str, float]
    strides: dict[str, float]
    faults: list[str]


def packed_sheets(hero: str, form: str) -> list[Sheet]:
    names = [n for n in sheet_names(hero, form) if n not in UNPACKED and accepted(hero, form, n).exists()]
    return sorted((load_sheet(hero, form, name) for name in names), key=lambda sheet: bool(sheet.follows))


def form_frames(hero: str, form: str) -> FormFrames:
    stand = load_hero(hero).stand_height
    key = cut_sheet(accepted(hero, form, KEY_SHEET), load_sheet(hero, form, KEY_SHEET))
    key_scale = key.scale(stand)
    if key_scale is None:
        raise ValueError(f"{hero}/{form}/{KEY_SHEET} needs a measure")
    scales = {KEY_SHEET: key_scale}
    frames: list[Frame] = []
    strides: dict[str, float] = {}
    faults: list[str] = []
    runs: dict[str, CutSheet] = {}
    for sheet in packed_sheets(hero, form):
        name = sheet.name
        cut = cut_sheet(accepted(hero, form, name), sheet)
        if sheet.follows:
            scales[name] = scales[sheet.follows] / cut.size_beside(runs[sheet.follows])
        else:
            scales[name] = cut.scale(stand) or key_scale * math.sqrt(key.area() / cut.area())
        if sheet.cycle:
            runs[name] = cut
        frames += [f for f in cut.frames(scales[name]) if f.name not in cut.sheet.unused]
        if cut.planted:
            faults += [f"{hero}/{form}/{name}: {fault}" for fault in cut.planted.faults]
        if cut.planted and cut.sheet.cycle:
            strides[name.removesuffix("Run").removesuffix(RUN)] = cut.planted.stride * scales[name]
    names = [f.name for f in frames]
    doubled = sorted({n for n in names if names.count(n) > 1})
    if doubled:
        raise ValueError(f"Frame names used twice in {hero}/{form}: {', '.join(doubled)}")
    key_frames = key.frames(key_scale)
    palette = form_palette([f.image for f in frames + key_frames])
    return FormFrames(
        frames=[polish(f, palette) for f in frames],
        key=[polish(f, palette) for f in key_frames],
        scales=scales,
        strides=strides,
        faults=faults,
    )


def polish(frame: Frame, palette: Image.Image) -> Frame:
    return Frame(frame.name, finish(frame.image, palette), frame.anchor_x + 1, frame.anchor_y + 1)
