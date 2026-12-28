from dataclasses import dataclass

from gait.body import SHIN, THIGH, Leg, Point, Pose, along, point
from gait.build import Arm, Gait
from gait.legs import ankle_over_ball, ankle_over_heel, bend_to, foot
from gait.solve import Carry, upper_body

LAUNCH = "leap1"


@dataclass(frozen=True)
class Plant:
    x: float
    pitch: float


@dataclass(frozen=True)
class Hang:
    thigh: float
    knee: float
    pitch: float


@dataclass(frozen=True)
class Moment:
    name: str
    hip: tuple[float, float]
    lean: float
    near: Plant | Hang
    far: Plant | Hang
    lift: float
    drag: float
    yaw: float
    look: str
    shown: bool = True

    @property
    def on_floor(self) -> bool:
        return self.name == LAUNCH or isinstance(self.near, Plant) or isinstance(self.far, Plant)


STEPS = [
    Moment(
        "start",
        (1, 27.5),
        42,
        Plant(-17, -42),
        Hang(64, 86, -6),
        0,
        -8,
        14,
        "exploding out of a standstill, the near foot pushing hard behind, the far knee driving forward",
    ),
    Moment(
        "settle",
        (-2, 28.5),
        12,
        Plant(8, 0),
        Plant(-13, -34),
        10,
        9,
        -8,
        "coming to rest after a sudden stop, weight sinking onto the front foot, cloth and hair swinging forward past the body",
    ),
    Moment(
        LAUNCH,
        (1, 37.6),
        12,
        Hang(-13, 10, -58),
        Hang(52, 74, -24),
        16,
        11,
        12,
        "just leaving the floor in a jump, the near leg stretched straight down, cloth and hair pressed down and back",
        False,
    ),
    Moment(
        "apex",
        (0, 33),
        24,
        Hang(64, 98, -18),
        Hang(28, 88, -32),
        24,
        0,
        -6,
        "weightless at the top of a jump, both knees tucked, cloth and hair floating",
        False,
    ),
    Moment(
        "drop",
        (0, 35),
        18,
        Hang(44, 58, -8),
        Hang(6, 48, -34),
        38,
        -13,
        -9,
        "starting to fall, legs unfolding toward the floor, cloth and hair lifting upward",
        False,
    ),
    Moment(
        "touch",
        (0, 29.5),
        20,
        Plant(3, 0),
        Plant(-9, -30),
        30,
        -14,
        -6,
        "the instant both feet meet the floor after a fall, knees just starting to bend, cloth and hair still flying upward",
    ),
    Moment(
        "rebound",
        (-1, 27.5),
        26,
        Plant(6, 0),
        Plant(-12, -40),
        -6,
        9,
        5,
        "rising out of a landing, knees half bent, cloth and hair falling back down",
    ),
    Moment(
        "pivot",
        (2, 26.5),
        32,
        Plant(-15, -42),
        Plant(9, 0),
        0,
        -14,
        15,
        "just turned around and pushing off low in the new direction, cloth and hair still whipping around behind",
    ),
]

LEAP = [
    Moment(
        "leap1",
        (1, 37.6),
        12,
        Hang(-13, 10, -58),
        Hang(52, 74, -24),
        10,
        11,
        12,
        "the instant the near foot leaves the floor, near leg stretched straight down, cloth and hair pressed down",
    ),
    Moment(
        "leap2",
        (0, 37),
        16,
        Hang(-18, 28, -60),
        Hang(68, 92, -28),
        14,
        9,
        14,
        "driving upward, the far knee high, the near leg trailing, cloth and hair streaming down",
    ),
    Moment(
        "leap3",
        (0, 36),
        20,
        Hang(8, 62, -50),
        Hang(66, 96, -24),
        18,
        4,
        6,
        "slowing near the top, the near leg gathering under the body, cloth and hair losing their pull",
    ),
    Moment(
        "leap4",
        (0, 35),
        24,
        Hang(44, 96, -34),
        Hang(52, 100, -28),
        22,
        0,
        0,
        "the very top of the jump, both knees tucked, cloth and hair floating",
    ),
    Moment(
        "leap5",
        (0, 35),
        22,
        Hang(58, 86, -16),
        Hang(34, 84, -32),
        26,
        -5,
        -5,
        "tipping over the top, the near knee starting to open, cloth and hair beginning to lift",
    ),
    Moment(
        "leap6",
        (0, 35.5),
        18,
        Hang(50, 58, -6),
        Hang(14, 60, -34),
        32,
        -10,
        -8,
        "starting to fall, legs unfolding, cloth and hair lifting upward",
    ),
    Moment(
        "leap7",
        (0, 36),
        14,
        Hang(34, 34, 0),
        Hang(-2, 40, -38),
        38,
        -13,
        -9,
        "falling fast, legs reaching down, cloth and hair blown upward",
    ),
    Moment(
        "leap8",
        (0, 36.6),
        12,
        Hang(18, 14, 4),
        Hang(-6, 26, -30),
        40,
        -14,
        -8,
        "just above the floor, legs almost straight and ready to land, cloth and hair flying straight up",
    ),
]

MOMENTS = {"steps": STEPS, "leap": LEAP}


def set_leg(stance: Plant | Hang, hip: Point) -> Leg:
    if isinstance(stance, Hang):
        knee = hip + along(stance.thigh, THIGH)
        ankle = knee + along(stance.thigh - stance.knee, SHIN)
        return Leg(hip, knee, ankle, *foot(ankle, stance.pitch), False)
    floor = point(stance.x, 0, hip[2])
    ankle = ankle_over_heel(floor, stance.pitch) if stance.pitch >= 0 else ankle_over_ball(floor, stance.pitch)
    thigh, bend = bend_to(ankle - hip)
    knee = hip + along(thigh, THIGH)
    ankle = knee + along(thigh - bend, SHIN)
    return Leg(hip, knee, ankle, *foot(ankle, stance.pitch), True)


def bend_of(leg: Leg, stance: Plant | Hang) -> tuple[float, float, float]:
    if isinstance(stance, Hang):
        return stance.thigh, stance.knee, stance.pitch
    thigh, bend = bend_to(leg.ankle - leg.hip)
    return thigh, bend, stance.pitch


def carried(arm: Arm, moment: Moment) -> tuple[float, float, float]:
    trailing = arm.shoulder < -10
    return (
        arm.shoulder + (-0.4 if trailing else 1.0) * moment.lift,
        arm.elbow + (0.2 * moment.lift if trailing else -0.3 * moment.lift),
        moment.drag * (1 if trailing else -0.6),
    )


def moment_pose(gait: Gait, moment: Moment) -> Pose:
    pelvis = point(*moment.hip)
    carry = Carry(
        pelvis=pelvis,
        lean=moment.lean,
        pelvis_yaw=-moment.yaw * 0.5,
        chest_yaw=moment.yaw,
        head_y=None,
        near=carried(gait.near_arm, moment),
        far=carried(gait.far_arm, moment),
    )
    top = upper_body(gait, carry)
    near_leg, far_leg = set_leg(moment.near, top.near_hip), set_leg(moment.far, top.far_hip)
    angles = {"twist": carry.chest_yaw - carry.pelvis_yaw}
    for name, leg, stance, arm in (
        ("near", near_leg, moment.near, carry.near),
        ("far", far_leg, moment.far, carry.far),
    ):
        thigh, bend, pitch = bend_of(leg, stance)
        angles |= {
            f"{name} hip": thigh + moment.lean * 0.5,
            f"{name} knee": bend,
            f"{name} ankle": pitch - (thigh - bend),
            f"{name} shoulder": arm[0],
            f"{name} elbow": arm[1],
            f"{name} wrist": arm[2],
        }
    return Pose(0.0, pelvis, top.neck, top.head, near_leg, far_leg, top.near_arm, top.far_arm, top.items, angles)
