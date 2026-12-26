import shutil
import time
from pathlib import Path

from constants import RAW, ROOT, SHARED


def raw_dir(hero: str, form: str) -> Path:
    return RAW / hero / form


def accepted(hero: str, form: str, sheet: str) -> Path:
    return SHARED / hero / form / f"{sheet}.png"


def art_dir(hero: str) -> Path:
    return ROOT / "src/heroes" / hero / "art"


def reference(ref: str) -> Path:
    path = SHARED / ref if ref.endswith(".png") else SHARED / f"{ref}.png"
    if not path.exists():
        raise FileNotFoundError(f"Reference {ref} is missing: {path}")
    return path


def new_raw(hero: str, form: str, sheet: str) -> Path:
    folder = raw_dir(hero, form)
    folder.mkdir(parents=True, exist_ok=True)
    return folder / f"{sheet}-{time.strftime('%Y%m%d-%H%M%S')}-{time.monotonic_ns() % 1000:03d}.png"


def drafts(hero: str, form: str, sheet: str) -> list[Path]:
    return sorted(raw_dir(hero, form).glob(f"{sheet}-*.png"))


def accept(hero: str, form: str, sheet: str, draft: Path | None) -> Path:
    choices = drafts(hero, form, sheet)
    source = draft or (choices[-1] if choices else None)
    if source is None or not source.exists():
        raise FileNotFoundError(f"No draft of {hero}/{form}/{sheet} in {raw_dir(hero, form)}")
    target = accepted(hero, form, sheet)
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, target)
    prompt = source.with_suffix(".txt")
    if prompt.exists():
        shutil.copyfile(prompt, target.with_suffix(".txt"))
    return target


def raw_accepted(folder: str, sheet: str) -> Path:
    return SHARED / folder / f"{sheet}.png"


def new_raw_at(folder: str, sheet: str) -> Path:
    place = RAW / folder
    place.mkdir(parents=True, exist_ok=True)
    return place / f"{sheet}-{time.strftime('%Y%m%d-%H%M%S')}-{time.monotonic_ns() % 1000:03d}.png"


def accept_at(folder: str, sheet: str, draft: Path | None) -> Path:
    choices = sorted((RAW / folder).glob(f"{sheet}-*.png"))
    source = draft or (choices[-1] if choices else None)
    if source is None or not source.exists():
        raise FileNotFoundError(f"No draft of {folder}/{sheet}")
    target = raw_accepted(folder, sheet)
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, target)
    return target


def stage_scene_dir(stage: str) -> Path:
    return ROOT / "src/stages" / stage / "scene/art"
