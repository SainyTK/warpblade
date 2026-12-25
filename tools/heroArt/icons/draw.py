from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from constants import ICON_FORM, MAX_JOBS, PORTRAIT_SHEET
from icons.data import load_icon_sheet
from icons.prompt import icon_prompt
from models import load_hero
from services import accepted, generate, new_raw, reference


def portraits(hero: str, forms: list[str]) -> list[Path]:
    own = [accepted(hero, form, PORTRAIT_SHEET) for form in forms if form != "base"]
    return [reference(load_hero(hero).refs[0]), *[p for p in own if p.exists()]]


def draw_icon_sheet(hero: str, name: str) -> Path:
    sheet = load_icon_sheet(hero, name)
    prompt = icon_prompt(hero, sheet)
    images = portraits(hero, list(dict.fromkeys(i.entry.form for i in sheet.icons)))
    target = new_raw(hero, ICON_FORM, name)
    target.with_suffix(".txt").write_text(prompt + "\n\nImages:\n" + "\n".join(str(i) for i in images) + "\n")
    return generate(prompt, images, target)


def draw_icons(hero: str, names: list[str], times: int) -> None:
    jobs = [name for name in names for _ in range(times)]
    with ThreadPoolExecutor(max_workers=MAX_JOBS) as pool:
        for name, job in zip(jobs, [pool.submit(draw_icon_sheet, hero, n) for n in jobs], strict=True):
            print(f"{hero}/{ICON_FORM}/{name}: {job.result()}", flush=True)
