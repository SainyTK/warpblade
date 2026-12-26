import numpy as np
from PIL import Image
from scipy import ndimage

from constants import (
    MAX_LAYER_BYTES,
    OPAQUE,
    PLATE_SIZE,
    SCENE_FRINGE,
    SCENE_GROUND_ROW,
    SCENE_SHEETS,
    SCENE_SPECK,
    STRIP_TRIM,
    WRAP_EDGE,
)
from foe.cut import keyed
from scene.data import Scene, load_scene
from services import raw_accepted, stage_scene_dir, write_lossless

EIGHT = np.ones((3, 3), dtype=bool)


def strips(rgba: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    middle = rgba.shape[0] // 2
    trim = int(rgba.shape[0] * STRIP_TRIM)
    return rgba[trim : middle - trim], rgba[middle + trim : rgba.shape[0] - trim]


def fitted(strip: np.ndarray) -> Image.Image:
    width, height = PLATE_SIZE
    image = Image.fromarray(np.rint(strip).astype(np.uint8), "RGBA").convert("RGBa")
    tall = round(image.height * width / image.width)
    sized = image.resize((width, tall), Image.Resampling.BOX).convert("RGBA")
    out = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    out.paste(sized, (0, SCENE_GROUND_ROW - tall))
    return out


def filled_sky(image: Image.Image) -> Image.Image:
    pixels = np.asarray(image).copy()
    rows = np.flatnonzero(pixels[..., 3].min(axis=1) >= OPAQUE)
    pixels[: rows[0]] = pixels[rows[0]]
    pixels[rows[-1] + 1 :] = pixels[rows[-1]]
    pixels[..., 3] = 255
    return Image.fromarray(pixels, "RGBA")


def cleaned(image: Image.Image, wraps: bool) -> Image.Image:
    pixels = np.asarray(image).copy()
    solid = pixels[..., 3] >= OPAQUE
    labels, count = ndimage.label(solid, structure=EIGHT)
    areas = ndimage.sum_labels(np.ones_like(labels), labels, np.arange(1, count + 1))
    drop = {i + 1 for i in range(count) if areas[i] < SCENE_SPECK}
    if wraps:
        drop |= set(np.unique(labels[:, :WRAP_EDGE])) | set(np.unique(labels[:, -WRAP_EDGE:]))
    keep = solid & ~np.isin(labels, sorted(drop - {0}))
    pixels[..., 3] = np.where(keep, 255, 0)
    pixels[~keep, :3] = 0
    return Image.fromarray(pixels, "RGBA")


def reduced(image: Image.Image, colours: int) -> Image.Image:
    alpha = image.getchannel("A")
    solid = np.asarray(alpha) > 0
    seen = np.asarray(image.convert("RGB"))[solid][None, :, :]
    palette = Image.fromarray(seen, "RGB").quantize(colors=colours, method=Image.Quantize.MEDIANCUT, kmeans=2)
    flat = image.convert("RGB").quantize(palette=palette, dither=Image.Dither.NONE).convert("RGB")
    flat.putalpha(alpha)
    pixels = np.asarray(flat).copy()
    pixels[~solid] = 0
    return Image.fromarray(pixels, "RGBA")


def shaved(strip: np.ndarray) -> np.ndarray:
    out = strip.copy()
    solid = ndimage.binary_erosion(strip[..., 3] >= OPAQUE, structure=EIGHT, iterations=SCENE_FRINGE, border_value=1)
    out[~solid, 3] = 0
    return out


def toned(image: Image.Image, tone: float) -> Image.Image:
    pixels = np.asarray(image).astype(np.float32)
    pixels[..., :3] *= tone
    return Image.fromarray(np.rint(pixels).astype(np.uint8), "RGBA")


def layer_image(scene: Scene, layer: str, strip: np.ndarray) -> Image.Image:
    if layer == "sky":
        shaped = filled_sky(fitted(strip))
    else:
        shaped = cleaned(fitted(shaved(strip)), layer == "near")
    return reduced(toned(shaped, scene.tones[layer]), scene.colours)


def pack_scene(stage: str) -> None:
    scene = load_scene(stage)
    folder = stage_scene_dir(stage)
    for sheet, layers in SCENE_SHEETS.items():
        path = raw_accepted(scene.folder, sheet)
        rgb = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
        opaque = np.dstack([rgb, np.full(rgb.shape[:2], 255.0, dtype=np.float32)])
        cut = keyed(path, scene.key)
        for index, layer in enumerate(layers):
            strip = strips(opaque if layer == "sky" else cut)[index]
            size = write_lossless(layer_image(scene, layer, strip), folder / f"{layer}.webp")
            print(f"{stage}/{layer}: {size} bytes")
            if size > MAX_LAYER_BYTES:
                raise ValueError(f"{stage}/{layer} is {size} bytes, over {MAX_LAYER_BYTES}")
