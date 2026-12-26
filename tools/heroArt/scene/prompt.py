from constants import ASK, KEY_COLOURS, SCENE_SHEETS, SCENE_STYLE
from scene.data import Scene


def strip_line(scene: Scene, place: str, layer: str) -> str:
    text = scene.layers[layer]
    if layer == "sky":
        return f"{place} strip, a full opaque panorama from edge to edge: {text}"
    return (
        f"{place} strip, shapes standing on a perfectly flat pure {KEY_COLOURS[scene.key]} background: {text} "
        "Everything stands on the bottom edge of its strip and is cut off there; the flat colour shows everywhere "
        "above and between the shapes."
    )


def scene_prompt(scene: Scene, sheet: str) -> str:
    upper, lower = SCENE_SHEETS[sheet]
    follows = (
        "" if sheet == "far" else "The attached image shows the layers behind these ones: match its palette and style. "
    )
    return "\n".join(
        [
            ASK,
            f"Prompt: Parallax background layers for a 2D pixel-art side-scrolling action game, landscape 3:2, split "
            f"into exactly two equal horizontal strips of the full width, with a hard straight line between them and "
            f"no border. The place: {scene.look} {follows}",
            strip_line(scene, "Upper", upper),
            strip_line(scene, "Lower", lower),
            SCENE_STYLE,
        ]
    )
