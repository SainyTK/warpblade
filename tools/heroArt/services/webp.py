from io import BytesIO
from pathlib import Path

from PIL import Image


def write_lossless(image: Image.Image, path: Path) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, "WEBP", lossless=True, method=6, exact=False)
    return path.stat().st_size


def write_within(image: Image.Image, path: Path, limit: int) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    for quality in range(92, 40, -4):
        buffer = BytesIO()
        image.save(buffer, "WEBP", quality=quality, method=6)
        if buffer.tell() <= limit:
            path.write_bytes(buffer.getvalue())
            return buffer.tell()
    raise ValueError(f"{path.name} does not fit in {limit} bytes")
