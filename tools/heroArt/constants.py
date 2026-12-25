from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DATA = HERE / "heroes"
RAW = HERE / "raw"
SHARED = Path.home() / "orca/workspaces/warpblade/art-raw"
GENERATED = Path.home() / ".codex/generated_images"

COLS = 4
ROWS = 2
KEY_SHEET = "key"
PORTRAIT_SHEET = "portrait"
UNPACKED = (KEY_SHEET, PORTRAIT_SHEET)

STAND_HEIGHT = 80
STAND_HEIGHTS = {"aldric": 84, "brynn": 84, "cerise": 78, "saya": 78, "vesper": 78}

MAX_JOBS = 4
MAX_COLOURS = 64
MAX_FORM_BYTES = 260_000
MAX_PORTRAIT_BYTES = 100_000
PORTRAIT_SIZE = 672

ICON_FORM = "icons"
ICON_SIZE = 64
MAX_ICON_BYTES = 60_000
ICON_HUD_SIZE = 28
ICON_COLS = 6
ICON_LAYOUTS = ((6, 3, 2), (24, 6, 4))
ICON_GUTTER_SEARCH = 0.15
ICON_GUTTER_DARK = 16
ICON_GUTTER_TRIM = 0.04
ICON_INSET = 0.01
ICON_SHARPEN = (0.8, 60, 2)
TECHNIQUE_SOURCES = (
    ROOT / "src/heroes/{hero}/techniques.ts",
    ROOT.parent / "wb2-{hero}/src/heroes/{hero}/techniques.ts",
)
ASCENSION_MARK = "ASCENSIONS"

KEY_OPAQUE = 110
KEY_CLEAR = 200
DESPILL_BAND = 6
PURE_GREEN = 0.6
BODY_SHARE = 0.15
SPECK_AREA = 150
ROW_SHARE = 0.12
HIP_BAND = (0.5, 0.7)
OPAQUE = 128
SHARPEN = (1.0, 50, 3)
OUTLINE = (14, 10, 22)

ATLAS_WIDTH = 512
CONTACT_ZOOM = 4
CONTACT_STAGES = {
    "glacier": (21, 48, 78),
    "foundry": (83, 40, 42),
    "stone": (74, 134, 184),
    "dusk": (32, 26, 40),
}
STRIP_DELAY_MS = 90

ASK = "Use the built-in image_gen tool to generate exactly one image, then stop. Do not run any shell commands."

SHEET_LAYOUT = (
    "Layout: landscape 3:2, perfectly flat pure green background (#00FF00), a strict grid of 4 columns and 2 rows, "
    "8 poses, one full body per cell, every pose facing RIGHT, the same body scale in every cell, feet on the same "
    "baseline inside each row, wide empty green space between poses, nothing touching or crossing a cell border."
)

SHEET_STYLE = (
    "Style: crisp high-detail pixel-art look with hard-edged cel shading, clean dark outline, strong silhouettes, "
    "about 3.3 heads tall, JRPG super-deformed action hero. No pure green anywhere on the character. No motion lines, "
    "no slash effects, no ground shadow, no text, no numbers, no grid lines."
)

KEY_LINE = (
    "The first attached image is this form's key sheet: copy the face, hair, costume, weapon, colours, proportions "
    "and drawing style from it exactly."
)

PORTRAIT_KEY_LINE = (
    "The first attached image is this form's key sheet: copy the face, hair, costume, weapon and colours from it, "
    "drawn as a detailed portrait with normal adult proportions."
)

PORTRAIT_STYLE = (
    "Square 1:1 image. A bust portrait from the chest up, three-quarter view, head turned slightly to the right, the strong expression described above, "
    "in the same painted pixel-art anime style as the attached portrait: crisp linework, "
    "hard cel shading, rich detail in the hair and costume. Background: a smooth dark gradient of {colour}, darkest "
    "at the bottom. No text, no frame, no border, no logo."
)

ICON_LAYOUT = (
    "Layout: landscape 3:2, a strict grid of {cols} columns and {rows} rows of equal square tiles separated by thin "
    "pure black gutters. Every tile holds one icon painted edge to edge on its own dark background."
)

ICON_STYLE = (
    "Style: the same painted pixel-art anime style as the attached portraits, crisp linework, hard cel shading. One "
    "big clear subject per icon filling most of its tile, a bold silhouette, strong contrast against the dark "
    "background, few small details, so each icon reads at 28 pixels. No letters, no numbers, no text, no frames, no "
    "borders inside a tile, no interface elements."
)

ICON_ASCENSION = (
    "is an ascension: make it more dramatic than the others, the subject blazing with light, a radiant burst behind it"
)
