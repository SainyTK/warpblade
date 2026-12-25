from pathlib import Path

from models import Book, Pivot, Sheet

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
STYLE = HERE / "style.jpg"
RAW = HERE / "raw"
SHEETS = HERE / "sheets"
OUT = ROOT / "src/view/art"
CODEX_IMAGES = Path.home() / ".codex/generated_images"

COLUMNS = 4
ROWS = 2
FRAME_MOST = 192
DARK = 10
ATLAS_WIDTH = 2048
STEPS = {"edge": 0.16, "mid": 0.36, "light": 0.6, "core": 0.84}
WHITE_MOST = 0.3

CENTER: Pivot = "center"
FLOOR: Pivot = "floor"
LEFT: Pivot = "left"

SHEET_LIST: tuple[Sheet, ...] = (
    Sheet(
        "slash",
        Book(
            "crescent",
            CENTER,
            "one wide crescent sword slash swinging from upper left over to the lower right",
            "a thin bright leading edge appears",
            "the full wide crescent at its peak, a white-hot core along the smooth outer edge and torn flame-like streaks along the inner edge",
            "the crescent splitting into torn streaks",
            "last thin wisps",
        ),
        Book(
            "crescentThin",
            CENTER,
            "one quick slim slash: a crescent about a third as thick as the one above, swinging from upper left to lower right, a solid sharp blade of light with a smooth outer edge",
            "a short bright arc appears at the top",
            "the full slim crescent, solid white core along the outer edge, grey streaks torn off its inner edge",
            "the crescent thinning and splitting into two or three long torn streaks",
            "two short fading slivers",
        ),
    ),
    Sheet(
        "sweep",
        Book(
            "uppercut",
            CENTER,
            "one rising slash curling upward from the lower left to the top right, a tall vertical crescent",
            "a thin bright leading edge rising",
            "the full tall crescent at its peak with a white core on the outer edge and torn streaks inside",
            "the crescent splitting into torn upward streaks",
            "last wisps",
        ),
        Book(
            "spin",
            CENTER,
            "one full circular spinning slash, a ring of blade smear around an empty centre",
            "a quarter of the ring appears as a bright curved edge",
            "a full thick ring of torn smear with a white core on its outer edge",
            "the ring breaking apart into curved streaks",
            "a few curved slivers",
        ),
    ),
    Sheet(
        "pierce",
        Book(
            "thrust",
            LEFT,
            "one straight horizontal thrust pointing right, a long pointed lance of energy starting at the left edge of the cell",
            "a thin bright line shooting right",
            "a long thick lance with a sharp white tip and torn streaks trailing behind",
            "the lance breaking into parallel streaks",
            "a few slivers",
        ),
        Book(
            "cross",
            CENTER,
            "one X-shaped double slash, two straight cuts crossing in the middle",
            "the first diagonal cut appears as a thin bright line",
            "both cuts at full width crossing, white cores and torn edges",
            "both cuts splitting into torn streaks",
            "last slivers",
        ),
    ),
    Sheet(
        "impact",
        Book(
            "smash",
            FLOOR,
            "one ground smash seen from the side: a flat splash of energy spreading left and right along a floor line at the bottom of the cell, with spikes shooting up",
            "a flat white flash on the floor line",
            "a wide low splash with tall sharp spikes rising from the floor",
            "the spikes breaking into falling shards",
            "a few low fragments on the floor line",
        ),
        Book(
            "burst",
            CENTER,
            "one impact burst",
            "a small white-hot star flash",
            "large sharp radial spikes around a hollow centre",
            "the spikes breaking into shards",
            "a few fading sparks",
        ),
    ),
    Sheet(
        "blast",
        Book(
            "burstHeavy",
            CENTER,
            "one huge heavy impact burst with an open dark centre in every frame; pure white only on the tips and inner edges of the spikes, the rest light and mid grey",
            "a small hot four-point star with long thin spikes, no ball, no disc",
            "a wide ring of thick sharp radial spikes around a large empty black centre",
            "the ring broken into thick sharp fragments flying outward",
            "a few small fading fragments far out",
        ),
        Book(
            "shards",
            CENTER,
            "crystal shards flying outward from the centre",
            "a tight cluster of sharp crystal shards",
            "the shards spreading out, each a sharp faceted sliver",
            "the shards far apart and smaller",
            "a few tiny shards",
        ),
    ),
    Sheet(
        "ground",
        Book(
            "pillar",
            FLOOR,
            "one vertical pillar of energy erupting upward from a floor line at the bottom of the cell",
            "a thin bright column at the bottom",
            "a tall thick column with torn flame-like edges and a white core",
            "the column breaking into rising streaks",
            "a few rising wisps",
        ),
        Book(
            "groundWave",
            FLOOR,
            "one shock wave running to the right along a floor line at the bottom of the cell, a low wedge of torn energy hugging the floor",
            "a small low bright wedge on the floor",
            "a long low wave with sharp crests and a white core along the floor",
            "the wave breaking into low streaks",
            "a few low wisps",
        ),
    ),
    Sheet(
        "cloud",
        Book(
            "smoke",
            CENTER,
            "one puff of thick cartoon smoke, cel-painted in hard-edged rounded clumps with lighter tops and darker undersides",
            "a small round puff",
            "a big round clumped cloud",
            "the cloud breaking into separate clumps",
            "a few small clumps",
        ),
        Book(
            "dust",
            FLOOR,
            "one kick-up of dust from a landing, low wide clumps spreading left and right along a floor line at the bottom of the cell",
            "two small clumps at the floor",
            "a wide low spray of clumps to both sides",
            "the clumps spread farther and thinner",
            "a few small specks",
        ),
    ),
    Sheet(
        "element",
        Book(
            "flame",
            FLOOR,
            "one tongue of fire rising upward from the bottom of the cell, cel-painted flames with sharp tongues",
            "a small flame",
            "a tall flame with sharp licking tongues and a white core",
            "the flame tearing into rising tongues",
            "a few small rising embers",
        ),
        Book(
            "lightning",
            FLOOR,
            "one jagged lightning bolt striking down from the top to the bottom of the cell",
            "a thin jagged line",
            "a thick branched bolt with a white core and a small splash where it hits the bottom",
            "the bolt breaking into short jagged pieces",
            "a few jagged sparks",
        ),
    ),
    Sheet(
        "charm",
        Book(
            "petals",
            CENTER,
            "a swirl of sharp flower petals scattering outward",
            "a tight knot of petals",
            "petals swirling outward in a spiral",
            "petals scattered wide",
            "a few drifting petals",
        ),
        Book(
            "orb",
            CENTER,
            "one round energy orb",
            "a small bright dot with tiny sparkles",
            "a round orb with a white core and a thin ring around it",
            "the orb larger with short sharp rays",
            "the orb bursting into small sparks",
        ),
    ),
    Sheet(
        "spell",
        Book(
            "rune",
            CENTER,
            "one round magic circle seen face on, a sigil of thin lines with geometric glyphs",
            "an inner circle appears",
            "the full sigil with outer ring and glyphs",
            "the sigil breaking into arcs",
            "a few fading arc fragments",
        ),
        Book(
            "tornado",
            FLOOR,
            "one small whirlwind standing on a floor line at the bottom of the cell, a funnel of torn spiral streaks",
            "a thin twisting funnel",
            "a full funnel of torn spiral streaks, wide at the top",
            "the funnel coming apart into loose streaks",
            "a few curling wisps",
        ),
    ),
    Sheet(
        "shot",
        Book(
            "beam",
            LEFT,
            "one horizontal energy beam blasting to the right from the left edge of the cell",
            "a thin bright line",
            "a thick straight beam with a white core and torn edges",
            "the beam thinning and breaking into streaks",
            "a few streaks",
        ),
        Book(
            "muzzle",
            LEFT,
            "one gun muzzle flash pointing right from the left side of the cell",
            "a small sharp star flash",
            "a big flash with long spikes forward and short spikes to the sides",
            "the flash breaking into a few spikes",
            "a few small sparks",
        ),
    ),
)

SHEETS_BY_NAME = {sheet.name: sheet for sheet in SHEET_LIST}
