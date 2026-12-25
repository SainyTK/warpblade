from constants import ASK, KEY_LINE, KEY_SHEET, PORTRAIT_KEY_LINE, PORTRAIT_STYLE, SHEET_LAYOUT, SHEET_STYLE
from models import Design, Sheet


def identity(design: Design) -> str:
    hero = design.hero
    if design.advanced:
        return (
            f"An advanced class version of the character in the attached images. Same person: {hero.person} "
            f"New costume for the class {design.title.upper()}: {design.costume}"
        )
    return f"The attached images show the character: {hero.person} {design.costume}"


def attaches_key(sheet: Sheet, design: Design) -> bool:
    return any(ref == f"{design.hero.id}/{design.form}/{KEY_SHEET}" for ref in sheet.refs[:1])


def sheet_prompt(design: Design, sheet: Sheet) -> str:
    poses = "; ".join(f"{i} {p.pose}" for i, p in enumerate(sheet.poses, 1))
    lines = [
        "Prompt: A 2D fighting-game sprite sheet of ONE character on a perfectly flat pure green background "
        "(#00FF00), landscape 3:2.",
        identity(design),
        KEY_LINE if attaches_key(sheet, design) else "",
        "Keep the face, hair, clothes, colours and proportions identical in every pose.",
        SHEET_LAYOUT,
        f"Poses in reading order, {sheet.intro}: {poses}.",
        SHEET_STYLE,
    ]
    return "\n".join([ASK, " ".join(line for line in lines[:4] if line), *lines[4:]])


def portrait_prompt(design: Design, sheet: Sheet) -> str:
    look = " ".join(p.pose for p in sheet.poses)
    lines = [
        f"Prompt: {identity(design)}",
        PORTRAIT_KEY_LINE if attaches_key(sheet, design) else "",
        look,
        PORTRAIT_STYLE.format(colour=design.colour),
    ]
    return "\n".join([ASK, " ".join(line for line in lines if line)])


def prompt_for(design: Design, sheet: Sheet) -> str:
    return portrait_prompt(design, sheet) if sheet.portrait else sheet_prompt(design, sheet)
