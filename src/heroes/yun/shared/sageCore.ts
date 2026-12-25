import { cutRun, refuseCore, start } from "../../../combat";
import { hero } from "../../../game/state";
import type { Button } from "../../../types/moves";
import { leapPlanted } from "./sageStrings";

const TAP_SECONDS = 0.2;

export function pressSageCore(held: number): boolean {
  if (held > 0) {
    return start("guard");
  }
  if (!leapPlanted()) {
    refuseCore();
  }
  return true;
}

export function releaseSageCore(button: Button): void {
  const run = hero.run;
  if (button !== "core" || run?.id !== "guard") {
    return;
  }
  const tapped = run.t < TAP_SECONDS;
  cutRun();
  hero.state = hero.ground ? "idle" : "air";
  if (tapped) {
    leapPlanted();
  }
}
