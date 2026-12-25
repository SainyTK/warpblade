import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { constants, setPriority, tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const SLOTS = 6;
const RETRY_MS = 150;
const UNSIGNED_MS = 10_000;
const ROOT = join(tmpdir(), "warpblade-sim-slots");

const alive = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

function holder(slot: string): number {
  try {
    return Number(readFileSync(join(slot, "pid"), "utf8")) || 0;
  } catch {
    return 0;
  }
}

/** its holder is gone, or died before it could sign */
function abandoned(slot: string): boolean {
  const pid = holder(slot);
  if (pid > 0) {
    return !alive(pid);
  }
  const made = statSync(slot, { throwIfNoEntry: false })?.mtimeMs;
  return made !== undefined && Date.now() - made > UNSIGNED_MS;
}

function claim(slot: string): boolean {
  try {
    mkdirSync(slot);
  } catch {
    if (abandoned(slot)) {
      rmSync(slot, { recursive: true, force: true });
    }
    return false;
  }
  writeFileSync(join(slot, "pid"), String(process.pid));
  return true;
}

/** wait for one of the few places every checkout on this machine shares, so many agents can test at once without
 *  starving each other; the place is given back when the process ends */
export async function takeSlot(): Promise<void> {
  setPriority(constants.priority.PRIORITY_LOW);
  mkdirSync(ROOT, { recursive: true });
  for (;;) {
    for (let i = 0; i < SLOTS; i++) {
      const slot = join(ROOT, String(i));
      if (claim(slot)) {
        process.on("exit", () => rmSync(slot, { recursive: true, force: true }));
        process.on("SIGINT", () => process.exit(130));
        process.on("SIGTERM", () => process.exit(143));
        return;
      }
    }
    await sleep(RETRY_MS);
  }
}
