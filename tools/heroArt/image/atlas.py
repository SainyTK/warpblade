from PIL import Image

from constants import ATLAS_WIDTH

Rect = tuple[int, int, int, int]


def shelf_pack(images: dict[str, Image.Image]) -> tuple[Image.Image, dict[str, Rect]]:
    width = max(ATLAS_WIDTH, *(i.width + 2 for i in images.values()))
    order = sorted(images, key=lambda n: (-images[n].height, n))
    rects: dict[str, Rect] = {}
    x = y = shelf = 0
    for name in order:
        w, h = images[name].size
        if x + w > width:
            x, y, shelf = 0, y + shelf + 1, 0
        rects[name] = (x, y, w, h)
        x, shelf = x + w + 1, max(shelf, h)
    atlas = Image.new("RGBA", (width, y + shelf), (0, 0, 0, 0))
    for name, (x, y, _, _) in rects.items():
        atlas.paste(images[name], (x, y))
    return atlas, rects
