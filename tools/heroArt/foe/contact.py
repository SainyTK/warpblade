from pathlib import Path

from PIL import Image

from constants import RAW
from foe.cut import foe_frames
from foe.data import load_foe
from foe.pack import polish

ZOOM = 3
GAP = 8
BACK = (40, 44, 64)


def contact_foe(stage: str, names: list[str]) -> Path:
    rows: list[Image.Image] = []
    for name in names:
        frames = polish(foe_frames(load_foe(stage, name)))
        up = max(f.anchor_y for f in frames)
        down = max(f.image.height - f.anchor_y for f in frames)
        width = sum(f.image.width + GAP for f in frames)
        row = Image.new("RGB", (width, up + down + GAP), BACK)
        x = 0
        for f in frames:
            row.paste(f.image, (x, up - f.anchor_y), f.image)
            x += f.image.width + GAP
        rows.append(row)
    sheet = Image.new("RGB", (max(r.width for r in rows), sum(r.height for r in rows)), BACK)
    y = 0
    for row in rows:
        sheet.paste(row, (0, y))
        y += row.height
    out = RAW / "foes" / stage / "contact.png"
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.resize((sheet.width * ZOOM, sheet.height * ZOOM), Image.Resampling.NEAREST).save(out)
    return out
