from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from constants import MAX_JOBS
from gait import guide
from models import Design, Sheet, load_design, load_sheet
from prompts import prompt_for
from services import UsageLimit, generate, new_raw, reference


def references(design: Design, refs: list[str]) -> list[Path]:
    return [reference(ref) for ref in dict.fromkeys([*refs, *design.refs, *design.hero.refs])]


def attachments(design: Design, sheet: Sheet, target: Path) -> list[Path]:
    if sheet.gait is None:
        return references(design, sheet.refs)
    path = target.with_name(f"{target.stem}-guide.jpg")
    guide(sheet.board()).save(path, quality=95)
    return [reference(sheet.refs[0]), path]


def draw_one(hero: str, form: str, sheet_name: str) -> Path:
    design = load_design(hero, form)
    sheet = load_sheet(hero, form, sheet_name)
    prompt = prompt_for(design, sheet)
    target = new_raw(hero, form, sheet_name)
    images = attachments(design, sheet, target)
    target.with_suffix(".txt").write_text(prompt + "\n\nImages:\n" + "\n".join(str(i) for i in images) + "\n")
    return generate(prompt, images, target)


def draw(hero: str, form: str, sheets: list[str], times: int) -> list[Path]:
    jobs = [name for name in sheets for _ in range(times)]
    done: list[Path] = []
    with ThreadPoolExecutor(max_workers=MAX_JOBS) as pool:
        for name, job in zip(jobs, [pool.submit(draw_one, hero, form, name) for name in jobs], strict=True):
            try:
                done.append(job.result())
                print(f"{hero}/{form}/{name}: {done[-1]}", flush=True)
            except UsageLimit:
                raise
            except Exception as error:
                print(f"{hero}/{form}/{name} failed: {error}", flush=True)
    return done
