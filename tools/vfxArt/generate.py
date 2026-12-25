import re
import shutil
import subprocess
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from constants import CODEX_IMAGES, RAW, STYLE
from models import Sheet
from prompts import sheet_prompt

SESSION = re.compile(r"session id:\s*(\S+)")


def run_codex(prompt: str, log: Path) -> str:
    with tempfile.TemporaryDirectory() as work, log.open("w") as out:
        subprocess.run(
            [
                "codex",
                "exec",
                "--sandbox",
                "read-only",
                "--skip-git-repo-check",
                f"--image={STYLE}",
                prompt,
            ],
            cwd=work,
            stdin=subprocess.DEVNULL,
            stdout=out,
            stderr=subprocess.STDOUT,
            check=False,
        )
    found = SESSION.search(log.read_text())
    if not found:
        raise RuntimeError(f"no session id in {log}")
    return found.group(1)


def newest_image(session: str) -> Path:
    images = sorted((CODEX_IMAGES / session).glob("*.png"), key=lambda p: p.stat().st_mtime)
    if not images:
        raise RuntimeError(f"session {session} made no image")
    return images[-1]


def make_sheet(sheet: Sheet) -> Path:
    RAW.mkdir(parents=True, exist_ok=True)
    stem = f"{sheet.name}-{time.strftime('%Y%m%d-%H%M%S')}"
    prompt = sheet_prompt(sheet)
    (RAW / f"{stem}.txt").write_text(prompt + "\n")
    session = run_codex(prompt, RAW / f"{stem}.log")
    path = RAW / f"{stem}.png"
    shutil.copy(newest_image(session), path)
    return path


def generate(sheets: list[Sheet], workers: int) -> None:
    with ThreadPoolExecutor(max_workers=workers) as pool:
        jobs = {sheet.name: pool.submit(make_sheet, sheet) for sheet in sheets}
        for name, job in jobs.items():
            try:
                print(f"{name}: {job.result()}", flush=True)
            except Exception as error:
                print(f"{name} failed: {error}", flush=True)
