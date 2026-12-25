from dataclasses import dataclass

import numpy as np

from constants import HIP_BAND, ROW_SHARE


@dataclass(frozen=True)
class Body:
    top: int
    bottom: int
    hip_x: float

    @property
    def height(self) -> int:
        return self.bottom - self.top


def widest_run_centre(row: np.ndarray) -> float | None:
    filled = np.flatnonzero(row)
    if filled.size == 0:
        return None
    breaks = np.flatnonzero(np.diff(filled) > 1)
    starts = np.concatenate([[filled[0]], filled[breaks + 1]])
    ends = np.concatenate([filled[breaks], [filled[-1]]])
    widest = int(np.argmax(ends - starts))
    return (starts[widest] + ends[widest] + 1) / 2


def measure_body(mask: np.ndarray) -> Body:
    counts = mask.sum(axis=1)
    rows = np.flatnonzero(counts >= ROW_SHARE * counts.max())
    top, bottom = int(rows[0]), int(rows[-1]) + 1
    height = bottom - top
    band = range(top + int(HIP_BAND[0] * height), top + int(HIP_BAND[1] * height))
    centres = [c for y in band if (c := widest_run_centre(mask[y])) is not None]
    return Body(top=top, bottom=bottom, hip_x=float(np.median(centres)))
