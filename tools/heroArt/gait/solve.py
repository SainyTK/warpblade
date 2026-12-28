import math
from dataclasses import dataclass

from gait.body import (
    FOREARM,
    HAND,
    HEAD,
    HIP_HALF,
    NECK,
    SHOULDER_HALF,
    TRUNK,
    UPPER_ARM,
    ArmPose,
    Item,
    Point,
    Pose,
    along,
    point,
)
from gait.build import Arm, Gait, Weapon
from gait.legs import LegCycle

CHEST_LAG = 0.04
SHOULDER_LAG = 0.03
ELBOW_LAG = 0.08
WRIST_LAG = 0.13
HEAD_SHARE = 0.35
LEAN_SWAY = 1.6
PELVIS_TILT = 0.5
SHIELD_TILT = -10.0
HEAD_AHEAD = 5.0
HEAD_ABOVE = NECK + HEAD * 0.75

Angles = tuple[float, float, float]


def wave(phase: float) -> float:
    return math.cos(2 * math.pi * phase)


def side(yaw: float, half: float, near: bool) -> Point:
    turn = math.radians(yaw)
    reach = half if near else -half
    return point(math.sin(turn) * reach, 0, math.cos(turn) * reach)


def arm_angles(arm: Arm, phase: float) -> Angles:
    return (
        arm.shoulder + arm.swing * wave(phase - 0.5 - SHOULDER_LAG),
        arm.elbow + arm.elbow_swing * wave(phase - 0.5 - ELBOW_LAG),
        arm.wrist_swing * wave(phase - 0.5 - WRIST_LAG),
    )


def arm_pose(shoulder: Point, angles: Angles, lean: float) -> tuple[ArmPose, float]:
    upper = angles[0] - lean
    fore = upper + angles[1]
    elbow = shoulder + along(upper, UPPER_ARM)
    wrist = elbow + along(fore, FOREARM)
    return ArmPose(shoulder, elbow, wrist, wrist + along(fore, HAND)), fore


def reach_for(shoulder: Point, target: Point) -> ArmPose:
    gap = target - shoulder
    span = min(math.hypot(gap[0], gap[1]), UPPER_ARM + FOREARM - 0.1)
    aim = math.degrees(math.atan2(gap[0], -gap[1]))
    lift = math.degrees(math.acos((UPPER_ARM**2 + span**2 - FOREARM**2) / (2 * UPPER_ARM * max(span, 2.0))))
    elbow = shoulder + along(aim - lift, UPPER_ARM)
    fore = target - elbow
    wrist = elbow + along(math.degrees(math.atan2(fore[0], -fore[1])), FOREARM)
    return ArmPose(shoulder, elbow, wrist, target)


def held(weapon: Weapon, arm: ArmPose, fore: float, wrist: float) -> Item:
    grip = (arm.wrist + arm.hand) / 2
    if weapon.kind == "shield":
        up = along(SHIELD_TILT + wrist + 180, weapon.length)
        return Item(weapon.kind, weapon.hand == "near", grip - up * 0.55, grip + up * 0.45)
    aim = fore + weapon.bend + wrist
    return Item(weapon.kind, weapon.hand == "near", grip - along(aim, weapon.butt), grip + along(aim, weapon.length))


@dataclass(frozen=True)
class Carry:
    pelvis: Point
    lean: float
    pelvis_yaw: float
    chest_yaw: float
    head_y: float | None
    near: Angles
    far: Angles


@dataclass(frozen=True)
class UpperBody:
    neck: Point
    head: Point
    near_hip: Point
    far_hip: Point
    near_arm: ArmPose
    far_arm: ArmPose
    items: list[Item]


def upper_body(gait: Gait, carry: Carry) -> UpperBody:
    neck = carry.pelvis - along(-carry.lean, TRUNK)
    chest = neck + along(-carry.lean, 2.5)
    head = point(neck[0] + HEAD_AHEAD, neck[1] + HEAD_ABOVE if carry.head_y is None else carry.head_y)
    near_arm, near_fore = arm_pose(chest + side(carry.chest_yaw, SHOULDER_HALF, True), carry.near, carry.lean)
    far_arm, far_fore = arm_pose(chest + side(carry.chest_yaw, SHOULDER_HALF, False), carry.far, carry.lean)
    items = []
    for weapon in gait.weapons:
        near = weapon.hand == "near"
        arm, fore, wrist = (near_arm, near_fore, carry.near[2]) if near else (far_arm, far_fore, carry.far[2])
        item = held(weapon, arm, fore, wrist)
        items.append(item)
        if weapon.support is None:
            continue
        grip = item.butt + (item.tip - item.butt) * weapon.support
        if near:
            far_arm = reach_for(far_arm.shoulder, grip)
        else:
            near_arm = reach_for(near_arm.shoulder, grip)
    return UpperBody(
        neck=neck,
        head=head,
        near_hip=carry.pelvis + side(carry.pelvis_yaw, HIP_HALF, True),
        far_hip=carry.pelvis + side(carry.pelvis_yaw, HIP_HALF, False),
        near_arm=near_arm,
        far_arm=far_arm,
        items=items,
    )


class Runner:
    def __init__(self, gait: Gait):
        self.gait = gait
        self.legs = LegCycle(gait.stride, self.hip_height)

    def hip_height(self, phase: float) -> float:
        s = self.gait.stride
        return s.hip_height - s.bounce * wave(2 * (phase - s.duty / 2))

    def pose(self, phase: float) -> Pose:
        s = self.gait.stride
        height = self.hip_height(phase)
        steady = s.hip_height + HEAD_SHARE * (height - s.hip_height)
        carry = Carry(
            pelvis=point(0, height),
            lean=s.lean + LEAN_SWAY * wave(2 * (phase - s.duty / 2 - CHEST_LAG)),
            pelvis_yaw=s.pelvis_yaw * wave(phase),
            chest_yaw=-s.chest_yaw * wave(phase - CHEST_LAG),
            head_y=steady - along(-s.lean, TRUNK)[1] + HEAD_ABOVE,
            near=arm_angles(self.gait.near_arm, phase),
            far=arm_angles(self.gait.far_arm, phase + 0.5),
        )
        top = upper_body(self.gait, carry)
        level = point(-along(-s.lean, TRUNK)[0] + HEAD_AHEAD, carry.head_y or 0)
        return Pose(
            phase=phase,
            pelvis=carry.pelvis,
            neck=top.neck,
            head=level,
            near_leg=self.legs.pose(phase, top.near_hip),
            far_leg=self.legs.pose(phase + 0.5, top.far_hip),
            near_arm=top.near_arm,
            far_arm=top.far_arm,
            items=top.items,
            angles=self.angles(phase, carry),
        )

    def angles(self, phase: float, carry: Carry) -> dict[str, float]:
        out = {"twist": carry.chest_yaw - carry.pelvis_yaw}
        for name, at, arm in (("near", phase, carry.near), ("far", phase + 0.5, carry.far)):
            leg = self.legs.angles(at)
            out |= {
                f"{name} hip": leg.hip + PELVIS_TILT * self.gait.stride.lean,
                f"{name} knee": leg.knee,
                f"{name} ankle": leg.pitch - (leg.hip - leg.knee),
                f"{name} shoulder": arm[0],
                f"{name} elbow": arm[1],
                f"{name} wrist": arm[2],
            }
        return out
