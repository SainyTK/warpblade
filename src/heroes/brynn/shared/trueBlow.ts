import { formRamp, strike, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { HitSpec } from "../../../types/moves";
import { vfx } from "../../../vfx";

const TRUE_POWER = 1.5;
const TRUE_BREAKS = 2;
const CHEST = 18;
const EDGE = { reach: 110, power: 1.6 } as const;

/** a True blow is half as strong again and crushes */
export const trueShape = (spec: HitSpec): HitSpec => ({
  ...spec,
  power: spec.power * TRUE_POWER,
  breaks: (spec.breaks ?? 1) + TRUE_BREAKS,
  weight: "crush",
});

/** the flash of a clean release, and with Clean Release a crescent of force along the line ahead */
export function trueFlash(): void {
  const ramp = formRamp();
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp, radius: 30, life: 0.16, bend: 0.5 });
  vfx({ kind: "sparks", x: hero.x, y: hero.y - CHEST, ramp, count: 10, spread: 360, speed: 180, life: 0.2 });
  sfx.perfect();
  if (tech("br_true") < 2) {
    return;
  }
  const to = hero.x + hero.face * EDGE.reach;
  vfx({
    kind: "book",
    book: "crescent",
    x: hero.x + hero.face * 40,
    y: hero.y - CHEST,
    face: hero.face,
    ramp,
    size: 60,
    life: 0.3,
    vx: hero.face * 260,
  });
  strike(
    [Math.min(hero.x, to), hero.y - 44, Math.max(hero.x, to), hero.y],
    { power: EDGE.power, breaks: 1, push: 90 },
    { kind: "heavy", move: "edge" },
  );
}

export const trueWindow = (): number => 0.12 * (tech("br_true") > 0 ? 1.5 : 1);
