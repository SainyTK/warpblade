import { AFTERSHOCK } from "../constants/armoryTuning";
import { hero } from "../game/state";
import { hasGear } from "../store/meta";
import type { MoveRun } from "../types/moves";
import { vfx } from "../vfx";
import { formRamp } from "./form";
import { strikeAround } from "./strike";

const HEIGHT = 10;

/** the Armory's Aftershock: an evade ends in a small shockwave */
export function aftershock(run: MoveRun): void {
  if (run.def.button !== "evade" || !hasGear("warpShock")) {
    return;
  }
  const { radius, power, stun } = AFTERSHOCK;
  strikeAround(
    hero.x,
    hero.y - HEIGHT,
    radius,
    { power, stun, weight: "light" },
    { kind: "evade", move: "aftershock" },
  );
  vfx({ kind: "book", book: "groundWave", x: hero.x, y: hero.y, ramp: formRamp(), size: radius * 1.6, life: 0.24 });
}
