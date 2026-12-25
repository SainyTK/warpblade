from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from pack import flipbooks

RAMP = np.array([(58, 70, 104), (143, 163, 196), (223, 233, 247), (255, 255, 255)], np.uint8)
STEPS = (0.12, 0.35, 0.6, 0.82)
NIGHT = (14, 12, 26)
LABEL = (200, 196, 220)
ZOOM = 2
GAP = 8


def posterize(frame: np.ndarray) -> np.ndarray:
    lum = frame / 255.0
    out = np.zeros((*frame.shape, 3), np.uint8)
    out[:] = NIGHT
    for step, colour in zip(STEPS, RAMP, strict=True):
        out[lum >= step] = colour
    return out


def contact(path: Path) -> None:
    books = flipbooks()
    tile_w = max(fb.frames[0].shape[1] for fb in books) * ZOOM
    tile_h = max(fb.frames[0].shape[0] for fb in books) * ZOOM
    row_h = tile_h + 18
    sheet = Image.new("RGB", (4 * (tile_w + GAP) + GAP, len(books) * row_h), NIGHT)
    draw = ImageDraw.Draw(sheet)
    for r, fb in enumerate(books):
        y = r * row_h
        draw.text((GAP, y + 2), fb.book.name, fill=LABEL)
        for c, frame in enumerate(fb.frames):
            h, w = frame.shape
            art = Image.fromarray(posterize(frame)).resize((w * ZOOM, h * ZOOM), Image.Resampling.NEAREST)
            sheet.paste(art, (GAP + c * (tile_w + GAP), y + 16))
    sheet.save(path)
    print(path)
