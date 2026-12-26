import json
from dataclasses import dataclass

from constants import SCENE_TONES, SCENES


@dataclass(frozen=True)
class Scene:
    stage: str
    look: str
    layers: dict[str, str]
    key: str
    colours: int
    tones: dict[str, float]

    @property
    def folder(self) -> str:
        return f"scenes/{self.stage}"


def load_scene(stage: str) -> Scene:
    row = json.loads((SCENES / f"{stage}.json").read_text())
    return Scene(
        stage=stage,
        look=row["look"],
        layers=row["layers"],
        key=row.get("key", "green"),
        colours=row.get("colours", 48),
        tones=SCENE_TONES | row.get("tones", {}),
    )
