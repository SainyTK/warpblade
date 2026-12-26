import { formRamp, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { BlowAnswer, FoeBlow } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { rivalOf, score } from "./rival";

const GUARD = { until: 0.2, safe: 0.25, ahead: 16, up: 20 } as const;

const parrying = (): boolean => (hero.run?.id.startsWith("measure2") ?? false) && (hero.run?.t ?? 1) <= GUARD.until;

export function daggerMeets(blow: FoeBlow): BlowAnswer {
  const inFront = Math.sign(blow.fromX - hero.x) !== -hero.face;
  if (tech("ce_c_dagger") === 0 || blow.red || !inFront || !parrying()) {
    return null;
  }
  const x = hero.x + hero.face * GUARD.ahead;
  const y = hero.y - GUARD.up;
  vfx({ kind: "book", book: "cross", x, y, ramp: formRamp(), size: 34, life: 0.16, angle: 45 });
  vfx({ kind: "sparks", x, y, ramp: formRamp(), count: 8, face: hero.face, spread: 120, speed: 200, life: 0.24 });
  hero.inv = Math.max(hero.inv, GUARD.safe);
  sfx.parry();
  if (tech("ce_c_dagger") > 1 && blow.foe !== null && blow.foe === rivalOf()) {
    score();
  }
  return { kind: "stop" };
}
