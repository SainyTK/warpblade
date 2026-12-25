import json
from dataclasses import dataclass

from constants import DATA, ICON_LAYOUTS
from icons.catalogue import Entry, catalogue


@dataclass(frozen=True)
class Icon:
    entry: Entry
    subject: str


@dataclass(frozen=True)
class IconSheet:
    name: str
    icons: list[Icon]

    @property
    def grid(self) -> tuple[int, int]:
        for most, cols, rows in ICON_LAYOUTS:
            if len(self.icons) <= most:
                return cols, rows
        raise ValueError(f"An icon sheet holds at most {ICON_LAYOUTS[-1][0]} icons")


def load_sheets(hero: str) -> list[IconSheet]:
    rows = json.loads((DATA / hero / "icons.json").read_text())["sheets"]
    known = catalogue(hero)
    unknown = sorted({ident for sheet in rows.values() for ident, _ in sheet} - set(known))
    if unknown:
        raise ValueError(f"Icons for ids that {hero}/techniques.ts does not have: {', '.join(unknown)}")
    return [
        IconSheet(name=name, icons=[Icon(entry=known[ident], subject=subject) for ident, subject in sheet])
        for name, sheet in rows.items()
    ]


def load_icon_sheet(hero: str, name: str) -> IconSheet:
    found = [sheet for sheet in load_sheets(hero) if sheet.name == name]
    if not found:
        raise ValueError(f"{hero} has no icon sheet {name}")
    return found[0]


def missing(hero: str) -> list[str]:
    drawn = {icon.entry.id for sheet in load_sheets(hero) for icon in sheet.icons}
    return [ident for ident in catalogue(hero) if ident not in drawn]
