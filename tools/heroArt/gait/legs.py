import math
from dataclasses import dataclass
from functools import cached_property

import numpy as np
from scipy.interpolate import CubicHermiteSpline

from gait.body import ANKLE, ANKLE_TO_BALL, BALL_TO_TOE, HEEL_TO_ANKLE, SHIN, THIGH, Leg, Point, along, point
from gait.build import Stride

CONTACT_PITCH = 10.0
TOE_OFF_PITCH = -54.0
FLAT_FROM = 0.16
HEEL_RISE = 0.22
CONTACT_REACH = 14.8
KNEE_PEAK_AT = 0.45
HIP_PEAK_AT = 0.7
EDGE = 0.004
TOE_LIFT = 5.0
SWING_SLOPE = {"hip": (-120, 420), "knee": (-160, 420), "pitch": (-420, 420)}


@dataclass(frozen=True)
class LegAngles:
    hip: float
    knee: float
    pitch: float


def foot(ankle: Point, pitch: float) -> tuple[Point, Point, Point]:
    turn = math.radians(pitch)
    forward = point(math.cos(turn), math.sin(turn))
    down = point(math.sin(turn), -math.cos(turn))
    sole = ankle + down * ANKLE
    ball = sole + forward * ANKLE_TO_BALL
    lifted = min(1.0, max(0.0, ball[1] / TOE_LIFT))
    curl = turn if pitch > 0 else turn * lifted
    return sole - forward * HEEL_TO_ANKLE, ball, ball + point(math.cos(curl), math.sin(curl)) * BALL_TO_TOE


def ankle_over_ball(ball: Point, pitch: float) -> Point:
    turn = math.radians(pitch)
    forward = point(math.cos(turn), math.sin(turn))
    up = point(-math.sin(turn), math.cos(turn))
    return ball - forward * ANKLE_TO_BALL + up * ANKLE


def ankle_over_heel(heel: Point, pitch: float) -> Point:
    turn = math.radians(pitch)
    forward = point(math.cos(turn), math.sin(turn))
    up = point(-math.sin(turn), math.cos(turn))
    return heel + forward * HEEL_TO_ANKLE + up * ANKLE


def stance_pitch(share: float) -> float:
    if share < FLAT_FROM:
        return CONTACT_PITCH * (1 - share / FLAT_FROM)
    if share < HEEL_RISE:
        return 0.0
    k = (share - HEEL_RISE) / (1 - HEEL_RISE)
    return TOE_OFF_PITCH * k**1.3


def bend_to(ankle: Point) -> tuple[float, float]:
    reach = min(math.hypot(ankle[0], ankle[1]), THIGH + SHIN - 0.02)
    inner = math.acos((THIGH**2 + SHIN**2 - reach**2) / (2 * THIGH * SHIN))
    knee = 180 - math.degrees(inner)
    aim = math.degrees(math.atan2(ankle[0], -ankle[1]))
    lift = math.degrees(math.acos((THIGH**2 + reach**2 - SHIN**2) / (2 * THIGH * reach)))
    return aim + lift, knee


class LegCycle:
    """One leg over a stride: planted by IK while it carries the body, then swung forward from the hip."""

    def __init__(self, stride: Stride, hip_height):
        self.stride = stride
        self.hip_height = hip_height

    def planted(self, phase: float) -> LegAngles:
        s = self.stride
        share = phase / s.duty
        heel_x = CONTACT_REACH - HEEL_TO_ANKLE - s.length * phase
        floor = -self.hip_height(phase)
        pitch = stance_pitch(share)
        if pitch >= 0:
            ankle = ankle_over_heel(point(heel_x, floor), pitch)
        else:
            ankle = ankle_over_ball(point(heel_x + HEEL_TO_ANKLE + ANKLE_TO_BALL, floor), pitch)
        hip, knee = bend_to(ankle)
        return LegAngles(hip, knee, pitch)

    @cached_property
    def swing(self) -> dict[str, CubicHermiteSpline]:
        s = self.stride
        off, before = self.planted(s.duty - EDGE), self.planted(s.duty - 2 * EDGE)
        on, after = self.planted(EDGE), self.planted(2 * EDGE)
        span = 1 - s.duty
        at = [s.duty, s.duty + KNEE_PEAK_AT * span, s.duty + HIP_PEAK_AT * span, 1.0]
        curves = {}
        keys = {
            "hip": ([off.hip, 34.0, s.hip_peak, on.hip], [None, 230.0, 0.0, None]),
            "knee": ([off.knee, s.knee_peak, 82.0, on.knee], [None, 0.0, -360.0, None]),
            "pitch": ([off.pitch, -72.0, -6.0, on.pitch], [None, 150.0, 130.0, None]),
        }
        for name, (values, slopes) in keys.items():
            start = (getattr(off, name) - getattr(before, name)) / EDGE
            end = (getattr(after, name) - getattr(on, name)) / EDGE
            ends = [np.clip(start, *SWING_SLOPE[name]), *slopes[1:3], np.clip(end, -260, 260)]
            curves[name] = CubicHermiteSpline(at, values, ends)
        return curves

    def angles(self, phase: float) -> LegAngles:
        phase %= 1.0
        if phase <= self.stride.duty:
            return self.planted(phase)
        curves = self.swing
        return LegAngles(*(float(curves[n](phase)) for n in ("hip", "knee", "pitch")))

    def pose(self, phase: float, hip: Point) -> Leg:
        a = self.angles(phase)
        knee = hip + along(a.hip, THIGH)
        ankle = knee + along(a.hip - a.knee, SHIN)
        heel, ball, toe = foot(ankle, a.pitch)
        return Leg(hip, knee, ankle, heel, ball, toe, phase % 1.0 <= self.stride.duty)
