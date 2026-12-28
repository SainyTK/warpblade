import math
from dataclasses import dataclass

from PIL import Image, ImageDraw

from constants import (
    CELL_CENTRE,
    COLS,
    CYCLE_FLOOR,
    CYCLE_FRAMES,
    CYCLE_GRID,
    CYCLE_SCALE,
    MOMENT_FLOOR,
    ROWS,
    SHEET_SIZE,
)
from gait.body import HEAD, Leg, Point, Pose
from gait.build import Gait
from gait.moments import Moment, moment_pose
from gait.solve import Runner

SMOOTH = 3
CAMERA = 0.24
GREEN = (0, 255, 0)
EDGE = (16, 14, 26)
NEAR_LEG = (255, 140, 0)
FAR_LEG = (0, 110, 230)
NEAR_ARM = (228, 30, 40)
FAR_ARM = (130, 60, 220)
TRUNK_FILL = (190, 190, 200)
HEAD_FILL = (244, 208, 172)
STEEL = (250, 240, 70)
WOOD = (120, 84, 60)

Colour = tuple[int, int, int]


def across(p: Point) -> float:
    return float(p[0] * math.cos(CAMERA) - p[2] * math.sin(CAMERA))


class Pen:
    def __init__(self, draw: ImageDraw.ImageDraw, origin: tuple[float, float], scale: float, flat: int | None = None):
        self.draw = draw
        self.origin = origin
        self.scale = scale
        self.flat = flat

    def at(self, p: Point) -> tuple[float, float]:
        return (self.origin[0] + across(p) * self.scale, self.origin[1] - p[1] * self.scale)

    def limb(self, a: Point, b: Point, wide: float, thin: float, fill: Colour) -> None:
        for grow, colour in ((0.9, EDGE), (0.0, fill)):
            self.capsule(a, b, wide + grow, thin + grow, colour)

    def capsule(self, a: Point, b: Point, ra: float, rb: float, fill: Colour | int) -> None:
        fill = fill if self.flat is None else self.flat
        (ax, ay), (bx, by) = self.at(a), self.at(b)
        ra, rb = ra * self.scale, rb * self.scale
        turn = math.atan2(by - ay, bx - ax) + math.pi / 2
        c, s = math.cos(turn), math.sin(turn)
        self.draw.polygon(
            [
                (ax + c * ra, ay + s * ra),
                (bx + c * rb, by + s * rb),
                (bx - c * rb, by - s * rb),
                (ax - c * ra, ay - s * ra),
            ],
            fill=fill,
        )
        for x, y, r in ((ax, ay, ra), (bx, by, rb)):
            self.draw.ellipse([x - r, y - r, x + r, y + r], fill=fill)


def draw_leg(pen: Pen, leg: Leg, fill: Colour) -> None:
    pen.limb(leg.hip, leg.knee, 3.8, 3.0, fill)
    pen.limb(leg.knee, leg.ankle, 3.0, 2.3, fill)
    pen.limb(leg.heel + (leg.ankle - leg.heel) * 0.35, leg.ball, 2.0, 1.8, fill)
    pen.limb(leg.ball, leg.toe, 1.8, 1.4, fill)


def draw_arm(pen: Pen, pose: Pose, near: bool, fill: Colour) -> None:
    arm = pose.near_arm if near else pose.far_arm
    pen.limb(arm.shoulder, arm.elbow, 2.7, 2.2, fill)
    pen.limb(arm.elbow, arm.wrist, 2.2, 1.8, fill)
    pen.limb(arm.wrist, arm.hand, 2.3, 2.3, HEAD_FILL)


def draw_items(pen: Pen, pose: Pose, near: bool) -> None:
    for item in pose.items:
        if item.near != near:
            continue
        if item.kind == "shield":
            pen.limb(item.butt, item.tip, 4.0, 5.5, STEEL)
            continue
        guard = item.butt + (item.tip - item.butt) * 0.24
        pen.limb(item.butt, guard, 1.1, 1.1, WOOD)
        wide = 3.4 if item.kind == "slab" else 1.7
        pen.limb(guard, item.tip, wide, wide * 0.55, STEEL)


def draw_face(pen: Pen, pose: Pose) -> None:
    x, y = pen.at(pose.head)
    r = pen.scale
    pen.draw.polygon([(x + 11 * r, y - 1 * r), (x + 15.5 * r, y + 3 * r), (x + 10.5 * r, y + 5 * r)], fill=EDGE)
    pen.draw.ellipse([x + 5 * r, y - 2 * r, x + 8.5 * r, y + 3.5 * r], fill=EDGE)


def draw_pose(pen: Pen, pose: Pose) -> None:
    draw_items(pen, pose, False)
    draw_arm(pen, pose, False, FAR_ARM)
    draw_leg(pen, pose.far_leg, FAR_LEG)
    pen.limb(pose.far_leg.hip, pose.near_leg.hip, 3.6, 3.6, TRUNK_FILL)
    pen.limb(pose.pelvis, pose.neck, 4.8, 5.6, TRUNK_FILL)
    pen.limb(pose.far_arm.shoulder, pose.near_arm.shoulder, 3.0, 3.0, TRUNK_FILL)
    pen.limb(pose.head, pose.head + (0.01, 0, 0), HEAD, HEAD, HEAD_FILL)
    if pen.flat is None:
        draw_face(pen, pose)
    draw_leg(pen, pose.near_leg, NEAR_LEG)
    draw_items(pen, pose, True)
    draw_arm(pen, pose, True, NEAR_ARM)


@dataclass(frozen=True)
class Board:
    poses: list[Pose]
    grid: tuple[int, int]
    floor: float

    def origin(self, index: int) -> tuple[float, float]:
        cols, rows = self.grid
        width, height = SHEET_SIZE
        return ((index % cols + CELL_CENTRE) * width / cols, (index // cols + self.floor) * height / rows)

    def on_sheet(self, index: int, p: Point) -> tuple[float, float]:
        x0, y0 = self.origin(index)
        return x0 + across(p) * CYCLE_SCALE, y0 - p[1] * CYCLE_SCALE


def cycle_board(gait: Gait) -> Board:
    runner = Runner(gait)
    return Board([runner.pose(i / CYCLE_FRAMES) for i in range(CYCLE_FRAMES)], CYCLE_GRID, CYCLE_FLOOR)


def moment_board(gait: Gait, moments: list[Moment]) -> Board:
    return Board([moment_pose(gait, m) for m in moments], (COLS, ROWS), MOMENT_FLOOR)


def guide(board: Board) -> Image.Image:
    sheet = Image.new("RGB", (SHEET_SIZE[0] * SMOOTH, SHEET_SIZE[1] * SMOOTH), GREEN)
    draw = ImageDraw.Draw(sheet)
    for index, pose in enumerate(board.poses):
        x, y = board.origin(index)
        draw_pose(Pen(draw, (x * SMOOTH, y * SMOOTH), CYCLE_SCALE * SMOOTH), pose)
    return sheet.resize(SHEET_SIZE, Image.Resampling.LANCZOS)
