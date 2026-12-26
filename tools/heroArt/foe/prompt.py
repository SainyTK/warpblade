from constants import ASK, FOE_LAYOUT, FOE_STYLE, KEY_COLOURS
from foe.data import Foe, FoeSheet


def foe_prompt(foe: Foe, sheet: FoeSheet, first: bool) -> str:
    colour = KEY_COLOURS[foe.key]
    poses = "; ".join(f"{i} {pose}" for i, (_, pose) in enumerate(sheet.poses, 1))
    same = (
        "The first attached image shows monsters of the same game: match their pixel density, outline weight and "
        "shading, and copy none of their designs."
        if first
        else "The first attached image is this monster's own sheet: copy its design, colours, proportions and drawing "
        "style exactly."
    )
    return "\n".join(
        [
            ASK,
            f"Prompt: A 2D action-game enemy sprite sheet of ONE monster on a perfectly flat pure {colour} background, "
            f"landscape 3:2. The monster: {foe.look} {same} Keep the design identical in every pose.",
            FOE_LAYOUT.format(
                colour=colour, stance="floating at the centre of its cell" if foe.floats else "feet on one baseline"
            ),
            f"Poses in reading order: {poses}.",
            FOE_STYLE.format(name=foe.key),
        ]
    )
