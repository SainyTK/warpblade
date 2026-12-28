import json
from dataclasses import dataclass, field

from constants import (
    COLS,
    CYCLE_FRAMES,
    CYCLE_GRID,
    DATA,
    PORTRAIT_SHEET,
    ROWS,
    RUN,
    STAND_HEIGHT,
    STAND_HEIGHTS,
)
from gait import MOMENTS, Board, Gait, Moment, cycle_board, gait_of, moment_board


@dataclass(frozen=True)
class Hero:
    id: str
    name: str
    person: str
    refs: list[str]

    @property
    def stand_height(self) -> int:
        return STAND_HEIGHTS.get(self.id, STAND_HEIGHT)


@dataclass(frozen=True)
class Design:
    hero: Hero
    form: str
    costume: str
    colour: str
    title: str = ""
    refs: list[str] = field(default_factory=list)

    @property
    def advanced(self) -> bool:
        return bool(self.title)


@dataclass(frozen=True)
class Pose:
    name: str
    pose: str


@dataclass(frozen=True)
class Measure:
    frames: list[str]
    ratio: float


@dataclass(frozen=True)
class Sheet:
    name: str
    intro: str
    poses: list[Pose]
    refs: list[str]
    grounded: list[str]
    items: list[str]
    measure: Measure | None
    gait: Gait | None = None
    cycle: bool = False
    moments: list[Moment] = field(default_factory=list)
    carry: str = ""
    unused: list[str] = field(default_factory=list)
    follows: str = ""

    @property
    def grid(self) -> tuple[int, int]:
        return CYCLE_GRID if self.cycle else (COLS, ROWS)

    def board(self) -> Board:
        if self.gait is None:
            raise ValueError(f"{self.name} has no gait")
        return cycle_board(self.gait) if self.cycle else moment_board(self.gait, self.moments)

    @property
    def portrait(self) -> bool:
        return self.name == PORTRAIT_SHEET

    @property
    def frames(self) -> list[str]:
        return [p.name for p in self.poses]


def load_hero(hero: str) -> Hero:
    row = json.loads((DATA / hero / "hero.json").read_text())
    return Hero(id=hero, name=row["name"], person=row["person"], refs=row.get("refs", []))


def load_design(hero: str, form: str) -> Design:
    row = json.loads((DATA / hero / form / "design.json").read_text())
    return Design(hero=load_hero(hero), form=form, **row)


def moment_poses(moments: list[Moment], run: str) -> list[Pose]:
    guise = run.removesuffix("Run").removesuffix(RUN)
    return [Pose(name=f"{guise}{m.name.capitalize()}" if guise else m.name, pose=m.look) for m in moments]


def load_moments(hero: str, form: str, sheet: str, row: dict[str, str]) -> Sheet:
    whole = load_sheet(hero, form, row["run"])
    moments = MOMENTS[row["moments"]]
    poses = moment_poses(moments, row["run"])
    return Sheet(
        name=sheet,
        intro=row["moments"],
        poses=poses,
        refs=whole.refs,
        grounded=[],
        items=[],
        measure=None,
        gait=whole.gait,
        carry=whole.carry,
        moments=moments,
        follows=row["run"],
        unused=[pose.name for pose, moment in zip(poses, moments, strict=True) if not moment.shown],
    )


def load_sheet(hero: str, form: str, sheet: str) -> Sheet:
    row = json.loads((DATA / hero / form / f"{sheet}.json").read_text())
    if "moments" in row:
        return load_moments(hero, form, sheet, row)
    measure = row.get("measure")
    cycle = row.get("cycle")
    poses = [Pose(name=name, pose=pose) for name, pose in row.get("poses", [])]
    if cycle:
        poses = [Pose(name=f"{sheet}{i}", pose="") for i in range(1, CYCLE_FRAMES + 1)]
    return Sheet(
        name=sheet,
        intro=row.get("intro", ""),
        poses=poses,
        refs=row.get("refs", []),
        grounded=row.get("grounded", []),
        items=row.get("items", []),
        measure=Measure(frames=measure["frames"], ratio=measure["ratio"]) if measure else None,
        gait=gait_of(cycle) if cycle else None,
        cycle=bool(cycle),
        carry=row.get("carry", ""),
        unused=row.get("unused", []),
    )


def sheet_names(hero: str, form: str) -> list[str]:
    return sorted(p.stem for p in (DATA / hero / form).glob("*.json") if p.stem != "design")
