from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DATA = HERE / "heroes"
RAW = HERE / "raw"
SHARED = Path.home() / "orca/workspaces/warpblade/art-raw"
STRIDES = ROOT / "src/heroes/strides.json"
GENERATED = Path.home() / ".codex/generated_images"
FOES = HERE / "foes"
SCENES = HERE / "scenes"
FOE_ART = ROOT / "src/foeArt/assets"
FOE_STYLE_REF = HERE / "foes/style.png"
MAX_FOE_BYTES = 200_000
FOOT_BAND = 0.06

PLATE_SIZE = (1280, 360)
SCENE_GROUND_ROW = 316
SCENE_SHEETS = {"far": ("sky", "far"), "near": ("mid", "near")}
SCENE_SPECK = 60
SCENE_TONES = {"sky": 1.0, "far": 0.9, "mid": 0.62, "near": 0.34}
SCENE_FRINGE = 2
STRIP_TRIM = 0.008
WRAP_EDGE = 2
MAX_LAYER_BYTES = 420_000

KEY_COLOURS = {"green": "green (#00FF00)", "magenta": "magenta (#FF00FF)"}

COLS = 4
ROWS = 2
RUN = "run"
SHEET_SIZE = (1536, 1024)
CYCLE_FRAMES = 12
CYCLE_GRID = (4, 3)
CYCLE_SCALE = 3.2
CELL_CENTRE = 0.56
CYCLE_FLOOR = 0.86
MOMENT_FLOOR = 0.8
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
MAX_ICON_BYTES = 130_000
MAX_SHARED_BYTES = 170_000
SHARED_ICONS = ROOT / "src/skillArt/assets"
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

CYCLE_LAYOUT = (
    "Layout: landscape 3:2, perfectly flat pure green background (#00FF00), a strict grid of 4 columns and 3 rows, "
    "12 poses, one full body per cell, every pose facing RIGHT, the same body size in every cell, wide empty green "
    "space between poses, nothing touching or crossing a cell border."
)

POSE_GUIDE = (
    "The SECOND attached image is the POSE GUIDE: {count} wooden mannequins in a strict grid of 4 columns and {rows} rows, in "
    "reading order. Draw the character over every mannequin: one per cell, in the same cell, at the same place, the "
    "same size and in the same pose. Trace the guide. The hips, both knees, both ankles, the angle of both feet, the "
    "lean of the back, both shoulders, both elbows, both hands and the angle of the weapon land exactly where the "
    "mannequin has them. Colour code of the guide: ORANGE is the NEAR leg, closest to the viewer, drawn in front. BLUE "
    "is the FAR leg, drawn behind the near leg and one shade darker. RED is the NEAR arm, drawn in front of the body. "
    "PURPLE is the FAR arm, drawn behind the body. YELLOW is what the hands hold. Never copy these colours, they only "
    "tell the limbs apart, and leave no part of a mannequin showing."
)

CYCLE_MOTION = (
    "The chest twists against the hips, so the shoulders turn a little from frame to frame as the guide shows. The head "
    "stays level and looks ahead in every frame. Hair and loose cloth stream back and ripple in a wave that travels from "
    "root to tip, a little further in each frame, and the wave closes between frame 12 and frame 1."
)

MOMENT_INTROS = {
    "steps": "8 in-between moments of starting, stopping, jumping, landing and turning",
    "leap": "ONE jump in 8 frames, in order, from leaving the floor to just before landing",
}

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

FOE_LAYOUT = (
    "Layout: landscape 3:2, perfectly flat pure {colour} background, a strict grid of 4 columns and 2 rows, 8 poses, "
    "one full body per cell, every pose facing RIGHT, the same body scale in every cell, {stance}, wide empty space "
    "between poses, nothing touching or crossing a cell border."
)

FOE_STYLE = (
    "Style: crisp high-detail pixel-art look with hard-edged cel shading, a clean dark outline and a strong readable "
    "silhouette, JRPG action-game monster, original design. No pure {name} anywhere on the monster. No motion lines, "
    "no slash effects, no projectiles unless a pose asks for one, no ground shadow, no text, no numbers, no grid lines."
)

SCENE_STYLE = (
    "Style: very fine, high-resolution pixel art drawn at one pixel per image pixel, tiny crisp details, no large "
    "square blocks, hard-edged shading with few colours per surface, strong depth, soft light from one source, low contrast far away and darker shapes nearer, so bright characters read in front. No characters, "
    "no creatures, no text, no interface, no frame, no floor in the foreground."
)
