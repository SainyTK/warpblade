import { formRamp, strikeFoe, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { BlowAnswer, FoeBlow } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { PLAIN_TAG } from "./blows";
import { momentum, momentumTier, spendMomentum } from "./momentum";

const CHEST = 18;
const TOP_TIER = 2;
const COST = 0.5;
const SAFE = 0.35;
const GUST = { power: 0.6, push: 260, around: true, tag: PLAIN_TAG } as const;
const ANSWER = { kind: "counter", breaks: 1, stagger: 0.9 } as const;

export function windVeil(blow: FoeBlow): BlowAnswer {
  const rank = tech("za_veil");
  if (rank === 0 || blow.red || momentumTier() < TOP_TIER) {
    return null;
  }
  spendMomentum(momentum() * COST);
  hero.inv = Math.max(hero.inv, SAFE);
  vfx({ kind: "book", book: "spin", x: hero.x, y: hero.y - CHEST, ramp: formRamp(), size: 60, life: 0.22 });
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp: formRamp(), radius: 34, life: 0.24, bend: 0.4 });
  sfx.swing(0.7);
  if (rank < 2 || !blow.foe) {
    return { kind: "evade" };
  }
  strikeFoe(blow.foe, GUST, { kind: "core", move: "veil" });
  return ANSWER;
}
