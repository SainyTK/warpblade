import math
from dataclasses import dataclass

import numpy as np

THIGH = 16.5
SHIN = 14.5
ANKLE = 4.5
HEEL_TO_ANKLE = 3.5
ANKLE_TO_BALL = 6.5
BALL_TO_TOE = 3.5
TRUNK = 21.0
NECK = 4.0
HEAD = 12.0
UPPER_ARM = 11.5
FOREARM = 10.0
HAND = 3.5
HIP_HALF = 3.6
SHOULDER_HALF = 7.4

Point = np.ndarray


def point(x: float, y: float, z: float = 0.0) -> Point:
    return np.array([x, y, z], dtype=float)


def along(degrees: float, length: float) -> Point:
    turn = math.radians(degrees)
    return point(math.sin(turn) * length, -math.cos(turn) * length)


@dataclass(frozen=True)
class Leg:
    hip: Point
    knee: Point
    ankle: Point
    heel: Point
    ball: Point
    toe: Point
    planted: bool


@dataclass(frozen=True)
class ArmPose:
    shoulder: Point
    elbow: Point
    wrist: Point
    hand: Point


@dataclass(frozen=True)
class Item:
    kind: str
    near: bool
    butt: Point
    tip: Point


@dataclass(frozen=True)
class Pose:
    phase: float
    pelvis: Point
    neck: Point
    head: Point
    near_leg: Leg
    far_leg: Leg
    near_arm: ArmPose
    far_arm: ArmPose
    items: list[Item]
    angles: dict[str, float]
