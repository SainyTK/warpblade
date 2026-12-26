import re
import shutil
import subprocess
import tempfile
from pathlib import Path

from constants import GENERATED
from services.slots import codex_slot

SESSION = re.compile(r"session id:\s*(\S+)")
LIMIT = re.compile(r"usage limit|rate limit|quota", re.IGNORECASE)


class UsageLimit(RuntimeError):
    pass


def generate(prompt: str, images: list[Path], target: Path) -> Path:
    log = target.with_suffix(".log")
    command = ["codex", "exec", "--sandbox", "read-only", "--skip-git-repo-check"]
    command += [f"--image={image}" for image in images]
    command.append(prompt)
    with codex_slot(), tempfile.TemporaryDirectory() as work, log.open("w") as out:
        subprocess.run(command, cwd=work, stdin=subprocess.DEVNULL, stdout=out, stderr=subprocess.STDOUT, check=False)
    text = log.read_text()
    session = SESSION.search(text)
    found = sorted((GENERATED / session.group(1)).glob("*.png"), key=lambda p: p.stat().st_mtime) if session else []
    if not found:
        if LIMIT.search(text):
            raise UsageLimit(f"Codex reports a usage limit, see {log}")
        raise RuntimeError(f"Codex made no image, see {log}")
    shutil.copyfile(found[-1], target)
    return target
