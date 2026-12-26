import { formRamp, giveEnergy, tech } from "../../../../combat";
import { hero, progress } from "../../../../game/state";
import type { MoveRun } from "../../../../types/moves";
import { vfx } from "../../../../vfx";

const GAIN = 1.25;
const NEARLY = 0.5;
const CHEST = 18;

const fullAfter = (spent: number): boolean => hero.energy + spent >= progress.stats.energy - NEARLY;

export const mindGain = (): number => (tech("yu_still") > 0 && fullAfter(0) ? GAIN : 1);

export function payHalf(run: MoveRun): void {
  const cost = run.def.energy ?? 0;
  if (cost === 0 || tech("yu_still") < 2 || !fullAfter(cost)) {
    return;
  }
  giveEnergy(cost / 2);
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp: formRamp(), radius: 30, life: 0.3, bend: 0.4 });
}
