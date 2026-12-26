import { formRamp, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import type { BlowAnswer, FoeBlow } from "../../../../types/moves";
import { vfx } from "../../../../vfx";
import { stanceRun } from "../stance";
import type { Glint } from "../timing";

const TAKEN = 0.5;
const CHEST = 18;

export function breathMeets(blow: FoeBlow, glint: Glint): BlowAnswer {
  const run = stanceRun();
  if (!run || blow.red || tech("sa_breath") === 0) {
    return null;
  }
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp: formRamp(), radius: 26, life: 0.2, bend: 0.3 });
  if (tech("sa_breath") > 1) {
    run.t = Math.max(run.t, glint.at);
  }
  return { kind: "soak", share: TAKEN };
}
