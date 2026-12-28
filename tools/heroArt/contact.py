import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from constants import CONTACT_STAGES, CONTACT_ZOOM, STRIP_DELAY_MS
from form import form_frames
from image import Frame

MARGIN = 12
LABEL = 18
STRIPS = {
    "run": [f"run{i}" for i in range(1, 13)],
    "leap": [f"leap{i}" for i in range(1, 9)],
    "idle": ["idle1", "idle2"],
}


def zoomed(frame: Frame) -> Image.Image:
    return frame.image.resize((frame.image.width * CONTACT_ZOOM, frame.image.height * CONTACT_ZOOM), Image.NEAREST)


def cell_size(frames: list[Frame]) -> tuple[int, int, int]:
    half = max(max(f.anchor_x, f.image.width - f.anchor_x) for f in frames)
    above = max(f.anchor_y for f in frames)
    below = max(f.image.height - f.anchor_y for f in frames)
    return (
        2 * half * CONTACT_ZOOM + MARGIN,
        (above + below) * CONTACT_ZOOM + MARGIN,
        above * CONTACT_ZOOM + MARGIN // 2,
    )


def frame_cell(
    frame: Frame, size: tuple[int, int, int], background: tuple[int, int, int], font: ImageFont.ImageFont
) -> Image.Image:
    width, height, floor_y = size
    cell = Image.new("RGB", (width, height + LABEL), background)
    left = width // 2 - frame.anchor_x * CONTACT_ZOOM
    top = floor_y - frame.anchor_y * CONTACT_ZOOM
    draw = ImageDraw.Draw(cell)
    draw.line([(0, floor_y), (width, floor_y)], fill=(255, 255, 255), width=1)
    cell.paste(zoomed(frame), (left, top), zoomed(frame))
    draw.rectangle([0, height, width, height + LABEL], fill=(0, 0, 0))
    draw.text(
        (4, height + 2), f"{frame.name} {frame.image.width}x{frame.image.height}", fill=(255, 255, 255), font=font
    )
    return cell


def grid(frames: list[Frame], font: ImageFont.ImageFont) -> Image.Image:
    stages = list(CONTACT_STAGES.values())
    size = cell_size(frames)
    cells = [frame_cell(f, size, stages[i % len(stages)], font) for i, f in enumerate(frames)]
    cols = 8
    rows = -(-len(cells) // cols)
    sheet = Image.new("RGB", (cols * cells[0].width, rows * cells[0].height), (0, 0, 0))
    for i, cell in enumerate(cells):
        sheet.paste(cell, ((i % cols) * cell.width, (i // cols) * cell.height))
    return sheet


def strip(frames: list[Frame], out: Path, name: str, font: ImageFont.ImageFont) -> None:
    background = CONTACT_STAGES["stone"]
    size = cell_size(frames)
    cells = [frame_cell(f, size, background, font) for f in frames]
    cells[0].save(out / f"{name}.gif", save_all=True, append_images=cells[1:], duration=STRIP_DELAY_MS, loop=0)
    stack = np.mean([np.asarray(c, dtype=np.float32) for c in cells], axis=0)
    onion = Image.fromarray(np.rint(stack).astype(np.uint8), "RGB")
    onion.save(out / f"{name}-onion.png")


def contact(hero: str, form: str) -> Path:
    out = Path(tempfile.gettempdir()) / "heroArt" / f"{hero}-{form}"
    out.mkdir(parents=True, exist_ok=True)
    packed = form_frames(hero, form)
    font = ImageFont.load_default(size=13)
    grid(packed.key + packed.frames, font).save(out / "contact.png")
    by_name = {f.name: f for f in packed.frames}
    proud = next((f for f in packed.key if f.name == "proud"), None)
    for name, names in STRIPS.items():
        chosen = [by_name[n] for n in names if n in by_name]
        if chosen:
            strip(chosen, out, name, font)
            side = [proud, *chosen] if proud else chosen
            grid(side, font).save(out / f"{name}-line.png")
    return out
