import re
from dataclasses import dataclass
from pathlib import Path

from constants import ASCENSION_MARK, TECHNIQUE_SOURCES

BLOCK = re.compile(r"\{[^{}]*\}")
FIELD = '{key}: "([^"]+)"'


@dataclass(frozen=True)
class Entry:
    id: str
    form: str
    ascension: bool


def field(block: str, key: str) -> str | None:
    found = re.search(FIELD.format(key=key), block)
    return found.group(1) if found else None


def technique_source(hero: str) -> Path:
    for pattern in TECHNIQUE_SOURCES:
        path = Path(str(pattern).format(hero=hero))
        if path.exists() and FIELD.format(key="id")[:4] in path.read_text():
            return path
    raise FileNotFoundError(f"No techniques.ts with ids for {hero}")


def catalogue(hero: str) -> dict[str, Entry]:
    source = technique_source(hero).read_text()
    split = source.find(ASCENSION_MARK + ": readonly")
    out: dict[str, Entry] = {}
    for match in BLOCK.finditer(source):
        block = match.group(0)
        ident = field(block, "id")
        if ident:
            out[ident] = Entry(id=ident, form=field(block, "form") or "base", ascension=0 <= split < match.start())
    return out
