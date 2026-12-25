import json
from pathlib import Path

from constants import COLS, DATA, KEY_SHEET, ROWS


def new_sheet(hero: str, form: str, sheet: str, frames: list[str]) -> Path:
    path = DATA / hero / form / f"{sheet}.json"
    if path.exists():
        raise FileExistsError(f"{path} already exists")
    names = frames or [f"{sheet}{i}" for i in range(1, COLS * ROWS + 1)]
    if len(names) != COLS * ROWS:
        raise ValueError(f"A sheet holds exactly {COLS * ROWS} frames")
    row = {
        "intro": f"one {sheet} move of the character, each pose clearly different",
        "poses": [[name, "write the pose of this frame"] for name in names],
        "refs": [f"{hero}/{form}/{KEY_SHEET}"],
        "grounded": names,
    }
    path.write_text(json.dumps(row, indent=2) + "\n")
    return path
