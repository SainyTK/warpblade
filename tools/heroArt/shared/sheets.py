import json
from concurrent.futures import ThreadPoolExecutor

from PIL import Image

from constants import (
    ASK,
    HERE,
    ICON_COLS,
    ICON_LAYOUT,
    ICON_LAYOUTS,
    ICON_SIZE,
    ICON_STYLE,
    MAX_JOBS,
    MAX_SHARED_BYTES,
    SHARED_ICONS,
)
from icons.cut import cut_icons
from services import generate, new_raw_at, raw_accepted, reference, write_within

FOLDER = "shared"


def load() -> dict[str, list[list[str]]]:
    return json.loads((HERE / "shared.json").read_text())


def shared_names() -> list[str]:
    return list(load())


def grid(count: int) -> tuple[int, int]:
    return next((cols, rows) for most, cols, rows in ICON_LAYOUTS if count <= most)


def prompt(icons: list[list[str]]) -> str:
    cols, rows = grid(len(icons))
    lines = [f"{i} {subject}, bright against a dark {tint} background" for i, (_, subject, tint) in enumerate(icons, 1)]
    empty = cols * rows - len(icons)
    tail = f" The last {empty} tiles stay plain dark." if empty else ""
    return "\n".join(
        [
            ASK,
            f"Prompt: A sheet of {cols * rows} square item icons for a 2D fantasy sword action game.",
            ICON_LAYOUT.format(cols=cols, rows=rows),
            f"Icons in reading order: {'; '.join(lines)}.{tail}",
            ICON_STYLE,
        ]
    )


def draw_one(name: str) -> None:
    text = prompt(load()[name])
    target = new_raw_at(FOLDER, name)
    target.with_suffix(".txt").write_text(text + "\n")
    print(f"shared/{name}: {generate(text, [reference('ref/kael-portrait')], target)}", flush=True)


def draw_shared(names: list[str]) -> None:
    with ThreadPoolExecutor(max_workers=MAX_JOBS) as pool:
        for job in [pool.submit(draw_one, name) for name in names or shared_names()]:
            job.result()


def pack_shared() -> None:
    tiles: dict[str, Image.Image] = {}
    for name, icons in load().items():
        source = raw_accepted(FOLDER, name)
        if source.exists():
            cut = cut_icons(Image.open(source), *grid(len(icons)))
            tiles |= {ident: tile for (ident, _, _), tile in zip(icons, cut, strict=False)}
    rows = -(-len(tiles) // ICON_COLS)
    atlas = Image.new("RGB", (ICON_COLS * ICON_SIZE, rows * ICON_SIZE))
    for i, tile in enumerate(tiles.values()):
        atlas.paste(tile, ((i % ICON_COLS) * ICON_SIZE, (i // ICON_COLS) * ICON_SIZE))
    size = write_within(atlas, SHARED_ICONS / "shared.webp", MAX_SHARED_BYTES)
    sheet = {"size": ICON_SIZE, "columns": ICON_COLS, "icons": list(tiles)}
    (SHARED_ICONS / "shared.json").write_text(json.dumps(sheet, indent=2) + "\n")
    print(f"shared: {len(tiles)} icons, {size} bytes")
