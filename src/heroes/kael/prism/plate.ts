import { tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { BlowAnswer, FoeBlow } from "../../../types/moves";
import { lodge } from "./shards";

const PLATE = { shards: 2, share: 0.5, better: 0.25 } as const;

function armoured(): boolean {
  const run = hero.run;
  const span = run?.def.armor;
  return run !== null && span !== undefined && run.t >= span[0] && run.t <= span[1];
}

export function plateMeets(blow: FoeBlow): BlowAnswer {
  const rank = tech("k_prism_plate");
  if (rank === 0 || blow.red || !armoured()) {
    return null;
  }
  if (blow.foe) {
    lodge(blow.foe, PLATE.shards);
  }
  return { kind: "soak", share: rank > 1 ? PLATE.better : PLATE.share };
}
