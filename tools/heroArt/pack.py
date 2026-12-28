import fcntl
import json

from PIL import Image

from constants import MAX_FORM_BYTES, MAX_PORTRAIT_BYTES, PORTRAIT_SHEET, STRIDES
from form import form_frames
from image import portrait_image, shelf_pack
from services import accepted, art_dir, write_lossless, write_within


def write_strides(hero: str, form: str, strides: dict[str, float]) -> None:
    if not strides:
        return
    with STRIDES.open("r+") as file:
        fcntl.flock(file, fcntl.LOCK_EX)
        rows = json.load(file) | {f"{hero}/{form}/{guise}": round(length, 1) for guise, length in strides.items()}
        file.seek(0)
        file.truncate()
        file.write(json.dumps(dict(sorted(rows.items())), indent=2) + "\n")


def pack(hero: str, form: str) -> None:
    packed = form_frames(hero, form)
    if packed.faults:
        raise ValueError("The run is not fit to ship:\n" + "\n".join(packed.faults))
    atlas, rects = shelf_pack({f.name: f.image for f in packed.frames})
    frames = {
        f.name: {"x": x, "y": y, "w": w, "h": h, "anchorX": f.anchor_x, "anchorY": f.anchor_y}
        for f in packed.frames
        for x, y, w, h in [rects[f.name]]
    }
    folder = art_dir(hero)
    write_strides(hero, form, packed.strides)
    size = write_lossless(atlas, folder / f"{form}.webp")
    (folder / f"{form}.json").write_text(json.dumps({"frames": frames}, indent=2) + "\n")
    scales = ", ".join(f"{k} {v:.4f}" for k, v in packed.scales.items())
    print(f"{hero}/{form}: {len(frames)} frames, {atlas.width}x{atlas.height}, {size} bytes, scale {scales}")
    if size > MAX_FORM_BYTES:
        raise ValueError(f"{hero}/{form}.webp is {size} bytes, over {MAX_FORM_BYTES}")
    source = accepted(hero, form, PORTRAIT_SHEET)
    if source.exists():
        bytes_ = write_within(portrait_image(Image.open(source)), folder / f"{form}-portrait.webp", MAX_PORTRAIT_BYTES)
        print(f"{hero}/{form}-portrait.webp: {bytes_} bytes")
