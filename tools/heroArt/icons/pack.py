import json
import tempfile
from pathlib import Path

from PIL import Image

from constants import ICON_COLS, ICON_FORM, ICON_HUD_SIZE, ICON_SIZE, MAX_ICON_BYTES
from icons.catalogue import technique_source
from icons.cut import cut_icons
from icons.data import load_sheets, missing
from services import accepted, art_dir, write_within


def icon_images(hero: str) -> dict[str, Image.Image]:
    images: dict[str, Image.Image] = {}
    for sheet in load_sheets(hero):
        source = accepted(hero, ICON_FORM, sheet.name)
        if not source.exists():
            continue
        tiles = cut_icons(Image.open(source), *sheet.grid)
        images |= {icon.entry.id: tile for icon, tile in zip(sheet.icons, tiles, strict=False)}
    return images


def rows_of(rects: dict[str, list[int]]) -> str:
    rows = [f"  {json.dumps(ident)}: {json.dumps(rect)}" for ident, rect in rects.items()]
    return "{\n" + ",\n".join(rows) + "\n}\n"


def pack_icons(hero: str) -> None:
    images = icon_images(hero)
    ids = list(images)
    rows = -(-len(ids) // ICON_COLS)
    atlas = Image.new("RGB", (ICON_COLS * ICON_SIZE, rows * ICON_SIZE))
    rects: dict[str, list[int]] = {}
    for i, ident in enumerate(ids):
        x, y = (i % ICON_COLS) * ICON_SIZE, (i // ICON_COLS) * ICON_SIZE
        atlas.paste(images[ident], (x, y))
        rects[ident] = [x, y, ICON_SIZE, ICON_SIZE]
    folder = art_dir(hero)
    size = write_within(atlas, folder / "icons.webp", MAX_ICON_BYTES)
    (folder / "icons.json").write_text(rows_of(rects))
    lacking = missing(hero)
    print(
        f"{hero}/icons from {technique_source(hero)}: {len(ids)} icons, {size} bytes"
        + (f", no sheet yet for {', '.join(lacking)}" if lacking else "")
    )


def contact_icons(hero: str) -> Path:
    images = icon_images(hero)
    out = Path(tempfile.gettempdir()) / "heroArt" / f"{hero}-icons.png"
    out.parent.mkdir(parents=True, exist_ok=True)
    cell = ICON_SIZE * 2 + ICON_HUD_SIZE + 24
    sheet = Image.new("RGB", (ICON_COLS * cell, -(-len(images) // ICON_COLS) * (ICON_SIZE * 2 + 16)), (18, 16, 26))
    for i, image in enumerate(images.values()):
        x, y = (i % ICON_COLS) * cell + 8, (i // ICON_COLS) * (ICON_SIZE * 2 + 16) + 8
        sheet.paste(image.resize((ICON_SIZE * 2, ICON_SIZE * 2), Image.Resampling.NEAREST), (x, y))
        sheet.paste(image.resize((ICON_HUD_SIZE, ICON_HUD_SIZE), Image.Resampling.BOX), (x + ICON_SIZE * 2 + 8, y))
    sheet.save(out)
    return out
