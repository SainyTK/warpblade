import fcntl
import tempfile
import time
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

SLOTS = 10
RETRY_SECONDS = 0.4
ROOT = Path(tempfile.gettempdir()) / "warpblade-codex-slots"


@contextmanager
def codex_slot() -> Iterator[None]:
    """One of the machine's drawing jobs, shared by every worktree that draws at the same time."""
    ROOT.mkdir(parents=True, exist_ok=True)
    while True:
        for index in range(SLOTS):
            handle = (ROOT / str(index)).open("w")
            try:
                fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
            except BlockingIOError:
                handle.close()
                continue
            try:
                yield
            finally:
                handle.close()
            return
        time.sleep(RETRY_SECONDS)
