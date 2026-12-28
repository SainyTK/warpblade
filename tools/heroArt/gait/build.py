from dataclasses import dataclass, field, fields


@dataclass(frozen=True)
class Stride:
    length: float
    duty: float
    lean: float
    hip_height: float
    bounce: float
    knee_peak: float
    hip_peak: float
    pelvis_yaw: float
    chest_yaw: float


@dataclass(frozen=True)
class Arm:
    shoulder: float
    swing: float
    elbow: float
    elbow_swing: float
    wrist_swing: float = 10.0


@dataclass(frozen=True)
class Weapon:
    hand: str
    length: float
    bend: float
    kind: str = "blade"
    support: float | None = None
    butt: float = 6.0


@dataclass(frozen=True)
class Gait:
    stride: Stride
    near_arm: Arm
    far_arm: Arm
    weapons: list[Weapon] = field(default_factory=list)


BUILDS = {
    "swift": Stride(145, 0.27, 36, 32.0, 2.3, 116, 68, 9, 15),
    "steady": Stride(141, 0.275, 32, 32.0, 2.0, 111, 65, 8, 13),
    "heavy": Stride(134, 0.285, 28, 31.9, 1.7, 106, 60, 7, 11),
}

ARMS = {
    "pump": Arm(shoulder=-2, swing=38, elbow=95, elbow_swing=14),
    "trail": Arm(shoulder=-34, swing=10, elbow=20, elbow_swing=6, wrist_swing=6),
    "ninja": Arm(shoulder=-44, swing=8, elbow=14, elbow_swing=6, wrist_swing=6),
    "hip": Arm(shoulder=-14, swing=7, elbow=78, elbow_swing=5, wrist_swing=3),
    "shield": Arm(shoulder=34, swing=6, elbow=78, elbow_swing=4, wrist_swing=3),
    "point": Arm(shoulder=37, swing=7, elbow=46, elbow_swing=6, wrist_swing=6),
    "baton": Arm(shoulder=26, swing=7, elbow=88, elbow_swing=5, wrist_swing=5),
    "shoulder": Arm(shoulder=30, swing=5, elbow=128, elbow_swing=4, wrist_swing=2),
    "across": Arm(shoulder=8, swing=5, elbow=62, elbow_swing=4, wrist_swing=3),
}


def reshape(base: Stride, changes: dict[str, float]) -> Stride:
    return Stride(**{f.name: changes.get(f.name, getattr(base, f.name)) for f in fields(Stride)})


def gait_of(row: dict) -> Gait:
    return Gait(
        stride=reshape(BUILDS[row["build"]], row.get("stride", {})),
        near_arm=ARMS[row["near"]],
        far_arm=ARMS[row["far"]],
        weapons=[Weapon(**w) for w in row.get("weapons", [])],
    )
