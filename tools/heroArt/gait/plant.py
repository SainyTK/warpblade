import math
from dataclasses import dataclass

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage, signal

from constants import CYCLE_FRAMES, CYCLE_SCALE, OPAQUE, SHEET_SIZE
from gait.body import Leg, Point, Pose
from gait.build import Gait
from gait.guide import Board, Pen, across, draw_pose
from gait.moments import Moment
from gait.size import face_of

SOLE_ROWS = 9
HEEL_STRIKE_ROWS = 24
BOOT = 18
SOLE_PIXELS = 6
TOE_WINDOW = 46
HEAD_HALF = 52
HEAD_SEARCH = 18
ROUGH = 3
ROUGH_REACH = 66
FRAME = (560, 560)
ANCHOR = (300.0, 490.0)
COARSE = 3
FLOOR_MARGIN = 2.4
MOST_FOOT_FIX = 6.0
MOST_FLOOR_FIX = 4.2
MOST_STRETCH = 1.3
LEAST_LIMB_COVER = 0.6
LEAST_ITEM_COVER = 0.45
ITEM_SLACK = 6
MOST_AREA_SPREAD = 0.24
LOOSER = {"area": 0.36, "legs": 0.5, "items": 0.25}
MOST_LOOP_STEP = 1.3


@dataclass(frozen=True)
class Planted:
    layers: list[np.ndarray]
    anchor: tuple[float, float]
    face: Image.Image
    stride: float
    report: dict[str, float]
    faults: list[str]


def planted_leg(pose: Pose) -> Leg | None:
    return next((leg for leg in (pose.near_leg, pose.far_leg) if leg.planted), None)


def toe_and_floor(solid: np.ndarray, toe_x: float, rows: int) -> tuple[float, float]:
    left, right = int(toe_x) - TOE_WINDOW, int(toe_x) + TOE_WINDOW
    near = solid[:, left:right]
    bottom = int(np.flatnonzero(near.sum(axis=1) >= 4).max()) + 1
    cols = np.flatnonzero(near[bottom - rows : bottom].sum(axis=0) >= 2)
    groups = np.split(cols, np.flatnonzero(np.diff(cols) > 1) + 1)
    boot = min(groups, key=lambda g: max(g[0] - TOE_WINDOW + BOOT, TOE_WINDOW - BOOT - g[-1], 0))
    return left + int(boot[-1]) + 1, bottom


def outline(board: Board, index: int) -> np.ndarray:
    image = Image.new("L", SHEET_SIZE, 0)
    draw_pose(Pen(ImageDraw.Draw(image), board.origin(index), CYCLE_SCALE, flat=255), board.poses[index])
    return np.asarray(image) > 0


def rough_shift(solid: np.ndarray, aim: np.ndarray) -> tuple[float, float]:
    rows, cols = np.nonzero(solid | aim)
    top, left = max(rows.min() - 8, 0), max(cols.min() - 8, 0)
    window = (slice(top, rows.max() + 8, ROUGH), slice(left, cols.max() + 8, ROUGH))
    a, b = solid[window].astype(np.float32), aim[window].astype(np.float32)
    match = signal.fftconvolve(a, b[::-1, ::-1], mode="full")
    middle = (b.shape[0] - 1, b.shape[1] - 1)
    reach = ROUGH_REACH // ROUGH
    near = match[max(middle[0] - reach, 0) : middle[0] + reach + 1, max(middle[1] - reach, 0) : middle[1] + reach + 1]
    y, x = np.unravel_index(int(near.argmax()), near.shape)
    return (
        float((x - min(reach, middle[1])) * ROUGH),
        float((y - min(reach, middle[0])) * ROUGH),
    )


class HeadTrack:
    def __init__(self, rgba: np.ndarray, solid: list[np.ndarray], board: Board):
        self.rgb = rgba[..., :3].astype(np.float32)
        self.solid = solid
        self.rough = [rough_shift(s, outline(board, i)) for i, s in enumerate(solid)]
        self.at = [
            (x + dx, y + dy)
            for (x, y), (dx, dy) in zip(
                (board.on_sheet(i, p.head) for i, p in enumerate(board.poses)), self.rough, strict=True
            )
        ]
        y, x = self.corner(0)
        size = 2 * HEAD_HALF
        self.mask = solid[0][y : y + size, x : x + size]
        self.look = self.rgb[y : y + size, x : x + size][self.mask]

    def face(self) -> Image.Image:
        return face_of(self.rgb, self.solid[0], self.at[0])

    def corner(self, index: int) -> tuple[int, int]:
        x, y = self.at[index]
        return round(y) - HEAD_HALF, round(x) - HEAD_HALF

    def miss(self, index: int, dx: int, dy: int) -> float:
        y, x = self.corner(index)
        size = 2 * HEAD_HALF
        top, left = y + dy, x + dx
        if top < 0 or left < 0 or top + size > self.rgb.shape[0] or left + size > self.rgb.shape[1]:
            return math.inf
        window = self.rgb[top : top + size, left : left + size][self.mask]
        inside = self.solid[index][top : top + size, left : left + size][self.mask]
        return float(np.abs(window - self.look).mean(axis=1).clip(0, 90)[inside].sum() + 90 * (~inside).sum())

    def shift(self, index: int) -> tuple[float, float]:
        if index == 0:
            return self.rough[0]
        coarse = range(-HEAD_SEARCH, HEAD_SEARCH + 1, COARSE)
        _, bx, by = min((self.miss(index, dx, dy), dx, dy) for dx in coarse for dy in coarse)
        fine = range(-COARSE + 1, COARSE)
        _, x, y = min((self.miss(index, bx + dx, by + dy), bx + dx, by + dy) for dx in fine for dy in fine)
        base, own = self.corner(0), self.corner(index)
        nudge_x = (own[1] - self.at[index][0]) - (base[1] - self.at[0][0])
        nudge_y = (own[0] - self.at[index][1]) - (base[0] - self.at[0][1])
        return x + nudge_x + self.rough[index][0], y + nudge_y + self.rough[index][1]


def between(values: dict[int, float], index: int) -> float:
    before = next(k for k in range(CYCLE_FRAMES) if (index - k) % CYCLE_FRAMES in values)
    after = next(k for k in range(CYCLE_FRAMES) if (index + k) % CYCLE_FRAMES in values)
    if before == 0:
        return values[index]
    a, b = values[(index - before) % CYCLE_FRAMES], values[(index + after) % CYCLE_FRAMES]
    return (a * after + b * before) / (before + after)


@dataclass(frozen=True)
class Fix:
    x: float
    y: float
    foot: float
    floor: float


def straighten(layer: np.ndarray, corner: tuple[float, float], fix: Fix, hip: float) -> np.ndarray:
    rows, cols = np.mgrid[0 : FRAME[0], 0 : FRAME[1]].astype(np.float32)
    x0, y0 = corner
    sole = ANCHOR[1] + FLOOR_MARGIN * CYCLE_SCALE
    top = ANCHOR[1] - hip * CYCLE_SCALE
    depth = np.clip((rows - top) / (sole - top), 0, 1.15)
    x = cols - ANCHOR[0] + x0 + fix.x + depth * fix.foot
    y = rows - ANCHOR[1] + y0 + fix.y + depth * fix.floor
    alpha = layer[..., 3:] / 255
    solid = np.dstack([layer[..., :3] * alpha, alpha * 255])
    out = np.dstack([ndimage.map_coordinates(solid[..., c], [y, x], order=1, cval=0.0) for c in range(4)])
    cover = np.maximum(out[..., 3:], 1) / 255
    return np.dstack([np.clip(out[..., :3] / cover, 0, 255), out[..., 3]])


def share(index: int) -> float:
    return (index % (CYCLE_FRAMES // 2)) / CYCLE_FRAMES


def fit_stride(toes: dict[int, float]) -> tuple[float, float]:
    at = np.array([share(i) for i in toes])
    slope, base = np.polyfit(at, np.array(list(toes.values())), 1)
    return -float(slope), float(base)


def on_frame(p: Point) -> tuple[float, float]:
    return (
        ANCHOR[0] + across(p) * CYCLE_SCALE,
        ANCHOR[1] - p[1] * CYCLE_SCALE,
    )


def cover(solid: np.ndarray, bones: list[tuple[Point, Point]], span: tuple[float, float]) -> float:
    spots = [on_frame(a + (b - a) * k) for a, b in bones for k in np.linspace(*span, 9)]
    rows, cols = solid.shape
    return float(np.mean([solid[min(round(y), rows - 1), min(round(x), cols - 1)] for x, y in spots]))


def changes(solid: list[np.ndarray]) -> list[float]:
    after = [*solid[1:], solid[0]]
    return [1 - float((a & b).sum() / (a | b).sum()) for a, b in zip(solid, after, strict=True)]


def faults_of(report: dict[str, float], own: dict[str, float] | None = None) -> list[str]:
    own = own or {}
    most = [
        ("cut", 0, "a figure is cut off at the edge of its frame over {:.0f} px"),
        ("foot", MOST_FOOT_FIX, "a foot is painted {:.1f} px off its stride"),
        ("floor", MOST_FLOOR_FIX, "a sole is painted {:.1f} px off the floor"),
        ("stretch", MOST_STRETCH, "the stride is painted {:.2f} times the guide"),
        ("area", MOST_AREA_SPREAD, "the body size changes by {:.0%}"),
        ("loop", MOST_LOOP_STEP, "the loop closes with a step {:.2f} times the largest inside it"),
    ]
    least = [
        ("legs", LEAST_LIMB_COVER, "the legs leave the guide, {:.0%} covered"),
        ("items", LEAST_ITEM_COVER, "the weapon leaves the guide, {:.0%} covered"),
    ]
    return [text.format(report[key]) for key, bound, text in most if report.get(key, 0) > own.get(key, bound)] + [
        text.format(report[key]) for key, bound, text in least if report[key] < own.get(key, bound)
    ]


def cycle_fixes(board: Board, track: HeadTrack, solid: list[np.ndarray]) -> tuple[list[Fix], float]:
    heads = [track.shift(i) for i in range(CYCLE_FRAMES)]
    toes: dict[int, float] = {}
    floors: dict[int, float] = {}
    for i, pose in enumerate(board.poses):
        leg = planted_leg(pose)
        if leg is None:
            continue
        aim = board.on_sheet(i, leg.toe)
        rows = HEEL_STRIKE_ROWS if share(i) == 0 else SOLE_ROWS
        toe, floor = toe_and_floor(solid[i], aim[0] + heads[i][0], rows)
        toes[i], floors[i] = toe - aim[0] - heads[i][0], floor - board.origin(i)[1] - heads[i][1]
    stretch, margin = fit_stride(toes)
    foot = {i: t - margin + stretch * share(i) for i, t in toes.items()}
    level = float(np.median(list(floors.values())))
    out = [
        Fix(
            x=heads[i][0],
            y=heads[i][1] + level - FLOOR_MARGIN * CYCLE_SCALE,
            foot=between(foot, i),
            floor=between({k: v - level for k, v in floors.items()}, i),
        )
        for i in range(CYCLE_FRAMES)
    ]
    return out, stretch


def lowest(solid: np.ndarray) -> int:
    return int(np.flatnonzero(solid.sum(axis=1) >= SOLE_PIXELS).max()) + 1


def moment_fixes(moments: list[Moment], board: Board, track: HeadTrack, solid: list[np.ndarray]) -> list[Fix]:
    out = []
    for i, moment in enumerate(moments):
        x, y = track.shift(i)
        standing = lowest(solid[i]) - board.origin(i)[1] - FLOOR_MARGIN * CYCLE_SCALE
        out.append(Fix(x=x, y=standing if moment.on_floor else max(y, standing), foot=0.0, floor=0.0))
    return out


def laid(board: Board, rgba: np.ndarray, masks: list[np.ndarray], found: list[Fix]) -> list[np.ndarray]:
    layers = []
    for i, fix in enumerate(found):
        layer = rgba.copy()
        layer[~masks[i], 3] = 0
        layers.append(straighten(layer, board.origin(i), fix, float(board.poses[i].pelvis[1])))
    return layers


def likeness(poses: list[Pose], solid: list[np.ndarray]) -> dict[str, float]:
    legs = [
        cover(solid[i], [(leg.hip, leg.knee), (leg.knee, leg.ankle), (leg.heel, leg.toe)], (0.1, 0.85))
        for i, p in enumerate(poses)
        for leg in (p.near_leg, p.far_leg)
    ]
    loose = [ndimage.binary_dilation(s, iterations=ITEM_SLACK) for s in solid]
    items = [cover(loose[i], [(w.butt, w.tip) for w in p.items], (0.35, 0.75)) for i, p in enumerate(poses) if p.items]
    areas = np.array([s.sum() for s in solid], dtype=float)
    return {
        "legs": float(np.mean(legs)),
        "items": float(np.mean(items)) if items else 1.0,
        "area": float(np.ptp(areas) / np.median(areas)),
        "cut": float(max(s[0].sum() + s[-1].sum() + s[:, 0].sum() + s[:, -1].sum() for s in solid)),
    }


def plant(gait: Gait, board: Board, rgba: np.ndarray, masks: list[np.ndarray]) -> Planted:
    painted = [m & (rgba[..., 3] >= OPAQUE) for m in masks]
    track = HeadTrack(rgba, painted, board)
    found, stretch = cycle_fixes(board, track, painted)
    layers = laid(board, rgba, masks, found)
    solid = [layer[..., 3] >= OPAQUE for layer in layers]
    steps = changes(solid)
    guided = gait.stride.length * CYCLE_SCALE
    report = likeness(board.poses, solid) | {
        "foot": max(abs(f.foot) for f in found) / CYCLE_SCALE,
        "floor": max(abs(f.floor) for f in found) / CYCLE_SCALE,
        "stretch": 1 + stretch / guided,
        "loop": steps[-1] / max(steps[:-1]),
    }
    return Planted(layers, ANCHOR, track.face(), guided + stretch, report, faults_of(report))


def place(moments: list[Moment], board: Board, rgba: np.ndarray, masks: list[np.ndarray]) -> Planted:
    painted = [m & (rgba[..., 3] >= OPAQUE) for m in masks]
    track = HeadTrack(rgba, painted, board)
    layers = laid(board, rgba, masks, moment_fixes(moments, board, track, painted))
    report = likeness(board.poses, [layer[..., 3] >= OPAQUE for layer in layers])
    return Planted(layers, ANCHOR, track.face(), 0.0, report, faults_of(report, LOOSER))
