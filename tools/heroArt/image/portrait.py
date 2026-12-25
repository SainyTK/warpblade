from PIL import Image

from constants import PORTRAIT_SIZE


def portrait_image(source: Image.Image) -> Image.Image:
    side = min(source.size)
    left, top = (source.width - side) // 2, (source.height - side) // 2
    square = source.convert("RGB").crop((left, top, left + side, top + side))
    return square.resize((PORTRAIT_SIZE, PORTRAIT_SIZE), Image.Resampling.LANCZOS)
