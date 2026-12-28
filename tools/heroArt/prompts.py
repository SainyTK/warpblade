from constants import (
    ASK,
    CYCLE_FRAMES,
    CYCLE_LAYOUT,
    CYCLE_MOTION,
    KEY_LINE,
    KEY_SHEET,
    PORTRAIT_KEY_LINE,
    PORTRAIT_STYLE,
    POSE_GUIDE,
    SHEET_LAYOUT,
    SHEET_STYLE,
)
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


def cycle_prompt(design: Design, sheet: Sheet) -> str:
    return "\n".join(
        [
            ASK,
            "Prompt: A 2D fighting-game sprite sheet of ONE character: a seamless 12-frame RUN CYCLE seen from the side, "
            "facing RIGHT, on a perfectly flat pure green background (#00FF00), landscape 3:2.",
            f"{KEY_LINE} {identity(design)}",
            POSE_GUIDE.format(count=CYCLE_FRAMES, rows=3),
            f"{sheet.carry} {CYCLE_MOTION}",
            "Keep the face, hair, clothes, colours, line width and proportions identical in every frame.",
            CYCLE_LAYOUT,
            SHEET_STYLE,
        ]
    )


def moments_prompt(design: Design, sheet: Sheet) -> str:
    poses = "; ".join(f"{i} {p.pose}" for i, p in enumerate(sheet.poses, 1))
    return "\n".join(
        [
            ASK,
            "Prompt: A 2D fighting-game sprite sheet of ONE character: 8 in-between moments of starting, stopping, "
            "jumping, landing and turning, seen from the side, facing RIGHT, on a perfectly flat pure green background "
            "(#00FF00), landscape 3:2.",
            f"{KEY_LINE} {identity(design)}",
            POSE_GUIDE.format(count=len(sheet.poses), rows=2),
            f"How the hands carry things, as in the run: {sheet.carry}",
            f"Poses in reading order: {poses}.",
            "Keep the face, hair, clothes, colours, line width and proportions identical in every pose.",
            SHEET_LAYOUT,
            SHEET_STYLE,
        ]
    )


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
    if sheet.portrait:
        return portrait_prompt(design, sheet)
    if sheet.gait:
        return cycle_prompt(design, sheet) if sheet.cycle else moments_prompt(design, sheet)
    return sheet_prompt(design, sheet)
