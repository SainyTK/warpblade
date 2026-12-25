import { formRamp, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { vfx } from "../../../vfx";

const SHOCK = { radius: 52, power: 0.6, push: 190 } as const;
const CHEST = 18;

/** Rebuke: a perfect guard throws a shock around the hero */
export function rebuke(): void {
  if (tech("al_rebuke") === 0) {
    return;
  }
  strikeAround(
    hero.x,
    hero.y - CHEST,
    SHOCK.radius,
    { power: SHOCK.power, push: SHOCK.push, breaks: tech("al_rebuke") > 1 ? 1 : 0 },
    { kind: "core", move: "rebuke" },
  );
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp: formRamp(), radius: SHOCK.radius, life: 0.26, bend: 0.7 });
}
