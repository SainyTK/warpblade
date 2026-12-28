import numpy as np

from constants import CELL_CENTRE, CYCLE_FLOOR, CYCLE_FRAMES, CYCLE_GRID, CYCLE_SCALE, SHEET_SIZE
from gait.body import Leg, Pose
from gait.build import Gait
from gait.limits import JOINT_LIMITS, MOST_JOINT_STEP
from gait.moments import MOMENTS, moment_pose
from gait.solve import Runner

FINE = 240
MOST_SLIDE = 0.35
LEAST_CLEARANCE = 0.8
MOST_HEAD_BOB = 2.2
LEAST_TWIST = 14.0
LOOP_GAP = 0.05
CELL_MARGIN = 3
CELL_WIDTH = SHEET_SIZE[0] / CYCLE_GRID[0] / CYCLE_SCALE
CELL_LEFT = CELL_WIDTH * CELL_CENTRE - CELL_MARGIN
CELL_RIGHT = CELL_WIDTH * (1 - CELL_CENTRE) - CELL_MARGIN
CELL_TOP = SHEET_SIZE[1] / CYCLE_GRID[1] / CYCLE_SCALE * CYCLE_FLOOR - CELL_MARGIN


def joint(name: str) -> str:
    return name.split(" ")[-1]


def limit_faults(poses: list[Pose]) -> list[str]:
    faults = []
    for name in poses[0].angles:
        values = [p.angles[name] for p in poses]
        limit = JOINT_LIMITS[joint(name)]
        if not (limit.holds(min(values)) and limit.holds(max(values))):
            faults.append(
                f"{name} runs {min(values):.0f} to {max(values):.0f}, limit {limit.low:.0f} to {limit.high:.0f}"
            )
    return faults


def snap_faults(frames: list[Pose]) -> list[str]:
    faults = []
    for name in frames[0].angles:
        values = np.array([p.angles[name] for p in frames])
        steps = np.abs(np.roll(values, -1) - values)
        most = MOST_JOINT_STEP[joint(name)]
        if steps.max() > most:
            at = int(steps.argmax()) + 1
            faults.append(f"{name} jumps {steps.max():.0f} degrees after frame {at}, most {most:.0f}")
    return faults


def contact_x(leg: Leg) -> float:
    if leg.heel[1] < 0.05:
        return float(leg.heel[0])
    return float(leg.ball[0]) - 10.0


def slide(gait: Gait, poses: list[Pose]) -> float:
    worst = 0.0
    for name in ("near_leg", "far_leg"):
        marks = []
        for p in poses:
            leg = getattr(p, name)
            if leg.planted:
                hip_shift = float(leg.hip[0])
                marks.append(((p.phase + (0.5 if name == "far_leg" else 0)) % 1.0, contact_x(leg) - hip_shift))
        ground = [x + gait.stride.length * at for at, x in marks]
        worst = max(worst, max(ground) - min(ground))
    return worst


def floor_faults(poses: list[Pose]) -> list[str]:
    lowest = min(min(leg.heel[1], leg.ball[1], leg.toe[1]) for p in poses for leg in (p.near_leg, p.far_leg))
    swing = [
        min(leg.heel[1], leg.ball[1], leg.toe[1])
        for p in poses
        for leg, at in ((p.near_leg, p.phase), (p.far_leg, (p.phase + 0.5) % 1.0))
        if 0.45 < at < 0.9
    ]
    faults = [] if lowest > -0.6 else [f"a foot sinks {-lowest:.1f} below the floor"]
    return (
        faults
        if min(swing) >= LEAST_CLEARANCE
        else [*faults, f"the swinging foot clears the floor by {min(swing):.1f}"]
    )


def item_faults(poses: list[Pose], floor: float = 3.0) -> list[str]:
    ends = [end for p in poses for i in p.items for end in (i.tip, i.butt)]
    if not ends:
        return []
    lowest = min(e[1] for e in ends)
    left, right, top = min(e[0] for e in ends), max(e[0] for e in ends), max(e[1] for e in ends)
    faults = [f"a weapon dips to {lowest:.1f}"] if lowest < floor else []
    if left < -CELL_LEFT or right > CELL_RIGHT or top > CELL_TOP:
        faults.append(f"a weapon leaves its cell: {left:.0f} to {right:.0f}, up to {top:.0f}")
    return faults


def check_moments(gait: Gait) -> list[str]:
    every = [m for moments in MOMENTS.values() for m in moments]
    poses = [moment_pose(gait, m) for m in every]
    faults = [
        f"{m.name}: {f}"
        for m, p in zip(every, poses, strict=True)
        for f in [*limit_faults([p]), *item_faults([p], 0.5)]
    ]
    for moment, pose in zip(every, poses, strict=True):
        low = min(p[1] for leg in (pose.near_leg, pose.far_leg) for p in (leg.heel, leg.ball, leg.toe))
        if low < -0.8:
            faults.append(f"{moment.name}: a foot sinks {-low:.1f} below the floor")
    return faults


def check_gait(gait: Gait) -> list[str]:
    runner = Runner(gait)
    frames = CYCLE_FRAMES
    fine = [runner.pose(i / FINE) for i in range(FINE)]
    drawn = [runner.pose(i / frames) for i in range(frames)]
    faults = [*limit_faults(fine), *snap_faults(drawn), *floor_faults(fine), *item_faults(fine)]
    slid = slide(gait, fine)
    if slid > MOST_SLIDE:
        faults.append(f"the planted foot slides {slid:.2f}")
    bob = np.ptp([p.head[1] for p in fine])
    if bob > MOST_HEAD_BOB:
        faults.append(f"the head bobs {bob:.1f}")
    twist = np.ptp([p.angles["twist"] for p in fine])
    if twist < LEAST_TWIST:
        faults.append(f"chest and pelvis only twist {twist:.0f} degrees")
    first, last = runner.pose(0.0), runner.pose(1.0)
    gap = max(float(np.abs(getattr(first, n).ankle - getattr(last, n).ankle).max()) for n in ("near_leg", "far_leg"))
    if gap > LOOP_GAP:
        faults.append(f"the loop does not close, {gap:.2f} apart")
    return faults
