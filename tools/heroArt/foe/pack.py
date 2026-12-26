import json

from constants import FOE_ART, MAX_FOE_BYTES
from foe.cut import foe_frames
from foe.data import load_foe
from image import Frame, finish, form_palette, shelf_pack
from services import write_lossless


def polish(frames: list[Frame]) -> list[Frame]:
    palette = form_palette([f.image for f in frames])
    return [Frame(f.name, finish(f.image, palette), f.anchor_x + 1, f.anchor_y + 1) for f in frames]


def pack_foe(stage: str, names: list[str]) -> None:
    for name in names:
        foe = load_foe(stage, name)
        frames = polish(foe_frames(foe))
        order = {f.name: i for i, f in enumerate(frames)}
        missing = sorted({n for clip in foe.clips.values() for n in clip.frames} - set(order))
        if missing:
            raise ValueError(f"{stage}/{name}: clips name frames no sheet has: {', '.join(missing)}")
        atlas, rects = shelf_pack({f.name: f.image for f in frames})
        sheet = {
            "imagePixelsPerArtPixel": 2,
            "frames": [[*rects[f.name], f.anchor_x, f.anchor_y] for f in frames],
            "clips": {
                clip: {"frames": [order[n] for n in c.frames], "fps": c.fps, "loop": c.loop}
                for clip, c in foe.clips.items()
            },
        }
        folder = FOE_ART / name
        folder.mkdir(parents=True, exist_ok=True)
        size = write_lossless(atlas, folder / "atlas.webp")
        (folder / "sheet.json").write_text(json.dumps(sheet) + "\n")
        print(f"{stage}/{name}: {len(frames)} frames, {atlas.width}x{atlas.height}, {size} bytes")
        if size > MAX_FOE_BYTES:
            raise ValueError(f"{name} is {size} bytes, over {MAX_FOE_BYTES}")
