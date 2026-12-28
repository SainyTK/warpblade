from dataclasses import dataclass


@dataclass(frozen=True)
class Range:
    low: float
    high: float

    def holds(self, value: float) -> bool:
        return self.low - 0.5 <= value <= self.high + 0.5


JOINT_LIMITS = {
    "hip": Range(-20, 120),
    "knee": Range(0, 135),
    "ankle": Range(-50, 38),
    "shoulder": Range(-60, 180),
    "elbow": Range(0, 150),
    "wrist": Range(-30, 20),
    "twist": Range(-35, 35),
}

MOST_JOINT_STEP = {
    "hip": 40.0,
    "knee": 58.0,
    "ankle": 48.0,
    "shoulder": 30.0,
    "elbow": 25.0,
    "wrist": 14.0,
    "twist": 20.0,
}
