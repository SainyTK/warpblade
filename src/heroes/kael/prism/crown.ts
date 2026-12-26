import { formRamp, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { lodge } from "./shards";

const CROWN = { power: 1.1, shards: 2, up: 18, push: 60, spread: 26 } as const;
const REACH = [0, 62, 104] as const;
const SPIKE = { size: 46, life: 0.3, delay: 0.03 } as const;

export function throwCrown(): void {
  const rank = tech("k_prism_crown");
  if (rank === 0) {
    return;
  }
  const reach = REACH[rank];
  const y = hero.y - CROWN.up;
  const ramp = formRamp();
  for (let out: number = CROWN.spread; out <= reach; out += CROWN.spread) {
    for (const side of [-1, 1]) {
      const x = hero.x + side * out;
      const delay = (out / CROWN.spread) * SPIKE.delay;
      vfx({ kind: "book", book: "shards", x, y, face: side, ramp, size: SPIKE.size, life: SPIKE.life, delay });
    }
  }
  const hits = strikeAround(
    hero.x,
    y,
    reach,
    { power: CROWN.power, breaks: rank, push: CROWN.push },
    { kind: "core", move: "crown" },
  );
  for (const { foe } of hits) {
    lodge(foe, CROWN.shards);
  }
  sfx.shatter(0.9);
}
