import { ascended, formRamp, own, strikeFoe } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import type { Landed, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { wearers } from "./roses";

export interface GardenState {
  gardenRun: MoveRun | null;
}

export const freshGarden = (): GardenState => ({ gardenRun: null });

const FELT = 0.6;
const PETALS = { size: 24, life: 0.18 } as const;

export function gardenFeels(hit: Landed, run: MoveRun): void {
  const state = own<GardenState>();
  if (!ascended("ce_one") || state.gardenRun === run) {
    return;
  }
  state.gardenRun = run;
  const others = wearers().filter((foe) => foe !== hit.foe && !run.struck.has(foe));
  for (const foe of others) {
    const [x, y] = enemyCenter(foe);
    vfx({ kind: "book", book: "petals", x, y, ramp: formRamp(), size: PETALS.size, life: PETALS.life });
    strikeFoe(foe, { power: hit.spec.power * FELT, weight: "light" }, { kind: "evade", move: "garden" });
  }
}
