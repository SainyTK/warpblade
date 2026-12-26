from pathlib import Path

from constants import SCENE_SHEETS
from scene.data import load_scene
from scene.prompt import scene_prompt
from services import generate, new_raw_at, raw_accepted


def draw_scene(stage: str, sheets: list[str], times: int) -> list[Path]:
    scene = load_scene(stage)
    done: list[Path] = []
    for sheet in sheets or list(SCENE_SHEETS):
        images = [] if sheet == "far" else [raw_accepted(scene.folder, "far")]
        prompt = scene_prompt(scene, sheet)
        for _ in range(times):
            target = new_raw_at(scene.folder, sheet)
            target.with_suffix(".txt").write_text(prompt + "\n")
            done.append(generate(prompt, images, target))
            print(f"{stage}/{sheet}: {done[-1]}", flush=True)
    return done
