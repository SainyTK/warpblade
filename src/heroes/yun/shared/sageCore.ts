import { cutRun, refuseCore, start } from "../../../combat";
import { hero } from "../../../game/state";
import type { Button } from "../../../types/moves";
import { guarding } from "./guard";
import { leapPlanted } from "./sageStrings";

const TAP_SECONDS = 0.2;

export function pressSageCore(held: number, stance = "guard"): boolean {
  if (held > 0) {
    return start(stance);
  }
  if (!leapPlanted()) {
    refuseCore();
  }
  return true;
}

export function releaseSageCore(button: Button, letGo?: () => void): void {
  const run = hero.run;
  if (button !== "core" || !guarding()) {
    return;
  }
  const tapped = (run?.t ?? 0) < TAP_SECONDS;
  cutRun();
  hero.state = hero.ground ? "idle" : "air";
  if (tapped) {
    leapPlanted();
    return;
  }
  letGo?.();
}
