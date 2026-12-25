from models import Book, Sheet

LEAD = "Use the built-in image_gen tool to generate exactly one image, then stop. Do not run any shell commands."

STYLE = (
    "A sprite sheet of hand-painted anime action effects for a 2D action game, in the same style as the attached "
    "reference: hard-edged cel-painted shapes with sharp tapered tips and torn, flame-like trailing edges, like the "
    "smears in a high-end hand-drawn fighting game. GREYSCALE ONLY, no colour at all: a pure white core, a light grey "
    "body, mid grey and dark grey torn edges, on a perfectly flat pure BLACK background. No soft glow, no blur, no "
    "gradients outside the shapes, crisp edges. No character, no weapon, no text, no numbers, no grid lines, no frames."
)

LAYOUT = (
    "Layout: landscape 3:2, a strict grid of 4 columns and 2 rows, one drawing per cell, each drawing fully inside its "
    "cell with wide black space between cells. Each row is one effect in 4 animation frames read left to right, the "
    "effect staying in the same place in each cell so the frames line up."
)


def row(label: str, book: Book) -> str:
    steps = "; ".join(f"{i + 1} {step}" for i, step in enumerate(book.steps))
    return f"{label} row: {book.subject}, in 4 frames: {steps}."


def sheet_prompt(sheet: Sheet) -> str:
    rows = " ".join((row("Top", sheet.top), row("Bottom", sheet.bottom)))
    return f"{LEAD}\nPrompt: {STYLE}\n{LAYOUT} {rows}"
