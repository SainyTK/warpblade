import math
from dataclasses import dataclass

from PIL import Image

from constants import KEY_SHEET, UNPACKED
from image import Frame, cut_sheet, finish, form_palette
from models import load_hero, load_sheet, sheet_names
from services import accepted


@dataclass(frozen=True)
class FormFrames:
    frames: list[Frame]
    key: list[Frame]
    scales: dict[str, float]


def form_frames(hero: str, form: str) -> FormFrames:
    stand = load_hero(hero).stand_height
    key = cut_sheet(accepted(hero, form, KEY_SHEET), load_sheet(hero, form, KEY_SHEET))
    key_scale = key.scale(stand)
    if key_scale is None:
        raise ValueError(f"{hero}/{form}/{KEY_SHEET} needs a measure")
    scales = {KEY_SHEET: key_scale}
    frames: list[Frame] = []
    for name in sheet_names(hero, form):
        if name in UNPACKED or not accepted(hero, form, name).exists():
            continue
        cut = cut_sheet(accepted(hero, form, name), load_sheet(hero, form, name))
        scales[name] = cut.scale(stand) or key_scale * math.sqrt(key.area() / cut.area())
        frames += cut.frames(scales[name])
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
    )


def polish(frame: Frame, palette: Image.Image) -> Frame:
    return Frame(frame.name, finish(frame.image, palette), frame.anchor_x + 1, frame.anchor_y + 1)
