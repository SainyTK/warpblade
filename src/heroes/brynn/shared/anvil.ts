import { formRamp, strikeFoe, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { FoeBlow } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { type ChargePlan, charging, raiseCharge } from "./charge";

const CHEST = 18;
const RING_OUT = { power: 0.6, breaks: 1, push: 240, around: true } as const;

export function anvil(blow: FoeBlow, plan: ChargePlan): void {
  const rank = tech("br_anvil");
  if (rank === 0 || blow.red || !charging(plan)) {
    return;
  }
  raiseCharge(plan);
  const side = Math.sign(blow.fromX - hero.x) || hero.face;
  vfx({
    kind: "sparks",
    x: hero.x + side * 12,
    y: hero.y - CHEST,
    ramp: formRamp(),
    count: 14,
    face: side,
    angle: 30,
    spread: 100,
    speed: 210,
    gravity: 420,
    life: 0.26,
  });
  sfx.block();
  if (rank > 1 && blow.foe) {
    strikeFoe(blow.foe, RING_OUT, { kind: "core", move: "anvil" });
  }
}
