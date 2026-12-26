import { ascended, buttonHeld, cutRun, giveEnergy } from "../../../combat";
import { hero } from "../../../game/state";
import type { Button } from "../../../types/moves";

const HELD_AT = 0.2;
const DRAIN = 16;
const LEAST = 1;

const facing = (): boolean => hero.run?.id === "redirect" && ascended("yu_long_mirror");

export const mirrorHeld = (): boolean => facing() && buttonHeld("core") && hero.energy > LEAST;

export function holdMirror(dt: number): void {
  const { run } = hero;
  if (!run || !mirrorHeld() || run.t < HELD_AT) {
    return;
  }
  run.t = HELD_AT;
  giveEnergy(-DRAIN * dt);
}

export function lowerMirror(button: Button): void {
  if (button !== "core" || !facing() || (hero.run?.t ?? 0) < HELD_AT) {
    return;
  }
  cutRun();
  hero.state = hero.ground ? "idle" : "air";
}
