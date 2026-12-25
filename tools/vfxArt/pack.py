import json
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from PIL import Image

from constants import ATLAS_WIDTH, COLUMNS, DARK, FRAME_MOST, OUT, ROWS, SHEET_LIST, SHEETS, STEPS, WHITE_MOST
from models import Book, Pivot

PAD = 2
PIVOTS: dict[Pivot, tuple[float, float]] = {"center": (0.5, 0.5), "floor": (0.5, 1.0), "left": (0.0, 0.5)}


@dataclass(frozen=True)
class Flipbook:
    book: Book
    frames: list[np.ndarray]


def grey(path: Path) -> np.ndarray:
    pixels = np.asarray(Image.open(path).convert("L"), dtype=np.uint8).copy()
    pixels[pixels < DARK] = 0
    return pixels


def cells(pixels: np.ndarray, row: int) -> list[np.ndarray]:
    h, w = pixels.shape
    cw, ch = w // COLUMNS, h // ROWS
    return [pixels[row * ch : (row + 1) * ch, c * cw : (c + 1) * cw] for c in range(COLUMNS)]


def union_box(frames: list[np.ndarray]) -> tuple[int, int, int, int]:
    lit = np.any(np.stack(frames) > 0, axis=0)
    ys, xs = np.nonzero(lit)
    if not len(xs):
        raise ValueError("an empty flipbook")
    h, w = lit.shape
    return max(0, xs.min() - PAD), max(0, ys.min() - PAD), min(w, xs.max() + 1 + PAD), min(h, ys.max() + 1 + PAD)


def cap_white(frame: np.ndarray) -> np.ndarray:
    lit = frame[frame >= STEPS["edge"] * 255]
    core = STEPS["core"] * 255
    light = STEPS["light"] * 255
    if not len(lit) or np.mean(lit >= core) <= WHITE_MOST:
        return frame
    top = float(np.quantile(lit, 1 - WHITE_MOST))
    if top <= light:
        return frame
    values = frame.astype(np.float32)
    upper = values >= light
    values[upper] = light + (values[upper] - light) * (core - light) / max(top - light, 1.0)
    return np.clip(values, 0, 255).astype(np.uint8)


def white_share(frame: np.ndarray) -> float:
    lit = frame[frame >= STEPS["edge"] * 255]
    return float(np.mean(lit >= STEPS["core"] * 255)) if len(lit) else 0.0


def flipbook(book: Book, row_cells: list[np.ndarray]) -> Flipbook:
    x0, y0, x1, y1 = union_box(row_cells)
    scale = min(1.0, FRAME_MOST / max(x1 - x0, y1 - y0))
    size = (max(1, round((x1 - x0) * scale)), max(1, round((y1 - y0) * scale)))
    frames = [
        cap_white(
            np.asarray(Image.fromarray(cell[y0:y1, x0:x1]).resize(size, Image.Resampling.LANCZOS), dtype=np.uint8)
        )
        for cell in row_cells
    ]
    over = [f"{white_share(f):.2f}" for f in frames if white_share(f) > WHITE_MOST + 0.02]
    if over:
        print(f"{book.name}: white still over a third in {len(over)} frames ({', '.join(over)})")
    return Flipbook(book, frames)


def flipbooks() -> list[Flipbook]:
    out: list[Flipbook] = []
    for sheet in SHEET_LIST:
        path = SHEETS / f"{sheet.name}.webp"
        if not path.exists():
            print(f"missing sheet: {sheet.name}")
            continue
        pixels = grey(path)
        out.extend(flipbook(book, cells(pixels, row)) for row, book in enumerate(sheet.books))
    return out


def pack() -> None:
    books = flipbooks()
    placed: dict[str, dict[str, object]] = {}
    x = y = shelf = 0
    spots: list[tuple[Flipbook, int, int]] = []
    for fb in books:
        h, w = fb.frames[0].shape
        if x + w * COLUMNS > ATLAS_WIDTH:
            x, y, shelf = 0, y + shelf, 0
        spots.append((fb, x, y))
        x += w * COLUMNS
        shelf = max(shelf, h)
    height = y + shelf
    atlas = np.zeros((height, ATLAS_WIDTH), np.uint8)
    for fb, bx, by in spots:
        h, w = fb.frames[0].shape
        rects: list[list[int]] = []
        for i, frame in enumerate(fb.frames):
            fx = bx + i * w
            atlas[by : by + h, fx : fx + w] = frame
            rects.append([fx, by])
        pivot_x, pivot_y = PIVOTS[fb.book.pivot]
        placed[fb.book.name] = {"w": w, "h": h, "pivotX": pivot_x, "pivotY": pivot_y, "frames": rects}
    OUT.mkdir(parents=True, exist_ok=True)
    Image.fromarray(atlas).convert("RGB").save(OUT / "vfx.webp", lossless=True, exact=True, method=6)
    sheet = {"width": ATLAS_WIDTH, "height": height, "steps": STEPS, "books": placed}
    (OUT / "vfx.json").write_text(json.dumps(sheet, indent=1) + "\n")
    kb = (OUT / "vfx.webp").stat().st_size / 1024
    print(f"{len(books)} books packed into {ATLAS_WIDTH} x {height}, {kb:.0f} KB")
