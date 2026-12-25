from constants import ASK, ICON_ASCENSION, ICON_LAYOUT, ICON_STYLE
from icons.data import IconSheet
from models import load_design, load_hero


def icon_line(index: int, hero: str, icon_subject: str, form: str, ascension: bool) -> str:
    colour = load_design(hero, form).colour
    line = f"{index} {icon_subject}, bright against a dark {colour} background, accents in {colour}"
    return f"{line}; this one {ICON_ASCENSION}" if ascension else line


def icon_prompt(hero: str, sheet: IconSheet) -> str:
    cols, rows = sheet.grid
    lines = [icon_line(i, hero, x.subject, x.entry.form, x.entry.ascension) for i, x in enumerate(sheet.icons, 1)]
    empty = cols * rows - len(sheet.icons)
    tail = f" The last {empty} tiles stay plain dark." if empty else ""
    return "\n".join(
        [
            ASK,
            f"Prompt: A sheet of {cols * rows} square skill icons for a 2D action game about {load_hero(hero).person}",
            ICON_LAYOUT.format(cols=cols, rows=rows),
            f"Icons in reading order: {'; '.join(lines)}.{tail}",
            ICON_STYLE,
        ]
    )
