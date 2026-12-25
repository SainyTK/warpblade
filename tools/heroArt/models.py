import json
from dataclasses import dataclass, field

from constants import DATA, PORTRAIT_SHEET, STAND_HEIGHT, STAND_HEIGHTS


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


def load_sheet(hero: str, form: str, sheet: str) -> Sheet:
    row = json.loads((DATA / hero / form / f"{sheet}.json").read_text())
    measure = row.get("measure")
    return Sheet(
        name=sheet,
        intro=row.get("intro", ""),
        poses=[Pose(name=name, pose=pose) for name, pose in row.get("poses", [])],
        refs=row.get("refs", []),
        grounded=row.get("grounded", []),
        items=row.get("items", []),
        measure=Measure(frames=measure["frames"], ratio=measure["ratio"]) if measure else None,
    )


def sheet_names(hero: str, form: str) -> list[str]:
    return sorted(p.stem for p in (DATA / hero / form).glob("*.json") if p.stem != "design")
