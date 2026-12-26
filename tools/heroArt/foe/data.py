import json
from dataclasses import dataclass
from pathlib import Path

from constants import FOES


@dataclass(frozen=True)
class FoeSheet:
    name: str
    poses: list[tuple[str, str]]

    @property
    def frames(self) -> list[str]:
        return [name for name, _ in self.poses]


@dataclass(frozen=True)
class Clip:
    frames: list[str]
    fps: int
    loop: bool


@dataclass(frozen=True)
class Foe:
    stage: str
    id: str
    look: str
    height: int
    floats: bool
    rooted: bool
    key: str
    air: list[str]
    sheets: list[FoeSheet]
    clips: dict[str, Clip]
    refs: list[str]

    @property
    def folder(self) -> str:
        return f"foes/{self.stage}/{self.id}"


def foe_path(stage: str, foe: str) -> Path:
    return FOES / stage / f"{foe}.json"


def load_foe(stage: str, foe: str) -> Foe:
    row = json.loads(foe_path(stage, foe).read_text())
    return Foe(
        stage=stage,
        id=foe,
        look=row["look"],
        height=row["height"],
        floats=row.get("floats", False),
        rooted=row.get("rooted", False),
        key=row.get("key", "green"),
        air=row.get("air", []),
        sheets=[FoeSheet(name, [(n, p) for n, p in poses]) for name, poses in row["sheets"].items()],
        clips={
            name: Clip(frames=clip["frames"], fps=clip.get("fps", 6), loop=clip.get("loop", False))
            for name, clip in row["clips"].items()
        },
        refs=row.get("refs", []),
    )
