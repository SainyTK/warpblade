import { formRamp, strikeAround, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import type { HitSpec, Landed } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { throwFoe } from "./crash";

const SPLASH = { radius: 40, power: 0.8, breaks: 0.5, push: 180 } as const;
const LIFT = -280;

export function splash(hit: Landed): void {
  if (hit.move !== "airPush" || tech("yu_mi_fall") === 0) {
    return;
  }
  const [x, y] = enemyCenter(hit.foe);
  vfx({ kind: "book", book: "burstHeavy", x, y, ramp: formRamp(), size: 54, life: 0.2 });
  vfx({ kind: "ring", x, y, ramp: formRamp(), radius: SPLASH.radius, life: 0.22, bend: 0.3 });
  const caught = strikeAround(x, y, SPLASH.radius, SPLASH, {
    kind: "core",
    move: "waterfall",
    but: new Set([hit.foe]),
  });
  for (const { foe } of caught) {
    throwFoe(foe, Math.sign(foe.x - hero.x));
  }
}

export const liftUp = (spec: HitSpec, move: string): HitSpec =>
  move === "airPull" && tech("yu_mi_fall") > 1 ? { ...spec, launch: LIFT } : spec;
