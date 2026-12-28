import json

import numpy as np
from PIL import Image

from constants import CYCLE_FRAMES, OPAQUE, ROOT, RUN, STRIDES
from gait import check_gait, check_moments
from models import load_sheet

HEROES = ROOT / "src/heroes"
SOLE_ROWS = (5, 2, 2, 3)
LEAST_SOLE = 4
PASSING = 2
PASSING_FOOT = 7
MOST_SLIDE = 2.6

Rows = dict[str, dict[str, int]]


def soles(alpha: np.ndarray, frame: dict[str, int], rows: int) -> list[int]:
    picture = alpha[frame["y"] : frame["y"] + frame["h"], frame["x"] : frame["x"] + frame["w"]]
    band = picture[max(0, frame["anchorY"] - rows) : frame["anchorY"] + 2]
    cols = np.flatnonzero(band.any(axis=0))
    groups = np.split(cols, np.flatnonzero(np.diff(cols) > 1) + 1)
    return [int(g[-1]) + 1 - frame["anchorX"] for g in groups if len(g) >= LEAST_SOLE]


def slip(index: int, toe: int, planned: float) -> float:
    ahead = toe - planned
    return 0.0 if index == PASSING and 0 < ahead < PASSING_FOOT else ahead


def misses(planted: list[list[int]], start: float, step: float) -> list[float]:
    return [
        min((slip(i, toe, start - step * i) for toe in toes), key=abs, default=99.0) for i, toes in enumerate(planted)
    ]


def slides(alpha: np.ndarray, frames: Rows, prefix: str, stride: float) -> list[float]:
    step = stride / CYCLE_FRAMES
    out: list[float] = []
    for first in (1, CYCLE_FRAMES // 2 + 1):
        planted = [soles(alpha, frames[f"{prefix}{first + i}"], rows) for i, rows in enumerate(SOLE_ROWS)]
        starts = [toe + step * i for i, toes in enumerate(planted) for toe in toes]
        out += min((misses(planted, start, step) for start in starts), key=lambda m: sum(map(abs, m)))
    return out


def guise_of(prefix: str) -> str:
    return prefix.removesuffix("Run").removesuffix(RUN)


def check_strides(only: list[str]) -> list[str]:
    strides = json.loads(STRIDES.read_text())
    faults: list[str] = []
    for path in sorted(HEROES.glob("*/art/*.json")):
        form = f"{path.parent.parent.name}/{path.stem}"
        if only and form not in only:
            continue
        frames = json.loads(path.read_text()).get("frames", {})
        alpha = np.asarray(Image.open(path.with_suffix(".webp")).convert("RGBA"))[..., 3] >= OPAQUE
        for prefix in (RUN, "bareRun"):
            if f"{prefix}1" not in frames:
                continue
            faults += check_one(form, prefix, frames, alpha, strides)
    return faults


def check_one(form: str, prefix: str, frames: Rows, alpha: np.ndarray, strides: dict[str, float]) -> list[str]:
    name = f"{form}/{prefix}"
    gait = load_sheet(*form.split("/"), prefix).gait
    faults = [f"{name}: {f}" for f in [*check_gait(gait), *check_moments(gait)]] if gait else [f"{name} has no gait"]
    missing = [i for i in range(1, CYCLE_FRAMES + 1) if f"{prefix}{i}" not in frames]
    key = f"{form}/{guise_of(prefix)}"
    if missing or key not in strides:
        return [*faults, f"{name}: frames {missing} or the stride are missing"]
    found = slides(alpha, frames, prefix, strides[key])
    print(f"{name:26s} stride {strides[key]:6.1f}  slide {' '.join(f'{s:+.1f}' for s in found)}")
    return (
        [*faults, f"{name}: the foot slides {max(map(abs, found)):.1f} px"]
        if max(map(abs, found)) > MOST_SLIDE
        else faults
    )
