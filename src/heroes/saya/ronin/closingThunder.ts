import { formRamp, giveBurst, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { strikeDown } from "./cut";

const LEAST_KILLS = 2;
const MOST_KILLS = 10;
const LONG_CHAIN = 5;
const FIFTH_OF_BURST = 20;
const RADIUS = 72;
const POWER = 0.8;
const PER_KILL = 0.4;
const CHEST = 17;
const BOLTS = [-46, 0, 46] as const;

export function closeInThunder(kills: number): void {
  if (tech("sa_rn_end") === 0 || kills < LEAST_KILLS) {
    return;
  }
  const y = hero.y - CHEST;
  for (const off of BOLTS) {
    strikeDown(hero.x + off, y);
  }
  vfx({ kind: "ring", x: hero.x, y, ramp: formRamp(), radius: RADIUS, life: 0.24, bend: 0.4 });
  strikeAround(
    hero.x,
    y,
    RADIUS,
    { power: POWER + PER_KILL * Math.min(MOST_KILLS, kills), breaks: 1, push: 60 },
    { kind: "core", move: "closingThunder" },
  );
  shake(0.16, 2.2);
  sfx.thunder();
  if (kills >= LONG_CHAIN && tech("sa_rn_end") > 1) {
    giveBurst(FIFTH_OF_BURST);
  }
}
