from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from constants import FOE_STYLE_REF, MAX_JOBS
from foe.data import Foe, FoeSheet, load_foe
from foe.prompt import foe_prompt
from services import UsageLimit, generate, new_raw_at, raw_accepted, reference


def draw_sheet(foe: Foe, sheet: FoeSheet, first: bool) -> Path:
    lead = FOE_STYLE_REF if first else raw_accepted(foe.folder, foe.sheets[0].name)
    prompt = foe_prompt(foe, sheet, first)
    images = [lead, *(reference(ref) for ref in foe.refs)]
    target = new_raw_at(foe.folder, sheet.name)
    target.with_suffix(".txt").write_text(prompt + "\n")
    return generate(prompt, images, target)


def draw_foe(stage: str, names: list[str], sheets: list[str]) -> list[Path]:
    foes = [load_foe(stage, name) for name in names]
    jobs = [
        (foe, sheet, sheet is foe.sheets[0])
        for foe in foes
        for sheet in foe.sheets
        if (sheet.name in sheets if sheets else sheet is foe.sheets[0])
    ]
    done: list[Path] = []
    with ThreadPoolExecutor(max_workers=MAX_JOBS) as pool:
        running = [(foe, sheet, pool.submit(draw_sheet, foe, sheet, first)) for foe, sheet, first in jobs]
        for foe, sheet, job in running:
            try:
                done.append(job.result())
                print(f"{foe.stage}/{foe.id}/{sheet.name}: {done[-1]}", flush=True)
            except UsageLimit:
                raise
            except Exception as error:
                print(f"{foe.stage}/{foe.id}/{sheet.name} failed: {error}", flush=True)
    return done
