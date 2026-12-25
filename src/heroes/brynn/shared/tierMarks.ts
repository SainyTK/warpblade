import { formRamp } from "../../../combat";
import { game, hero } from "../../../game/state";
import { vfx } from "../../../vfx";

const EVERY = 0.1;
const ABOVE = 46;
const GAP = 9;
const SIZE = 8;

/** the tiers of a held charge as small lights over her head, one for each tier reached */
export function markTiers(tier: number, dt: number): void {
  if (tier < 1 || Math.floor(game.clock / EVERY) === Math.floor((game.clock - dt) / EVERY)) {
    return;
  }
  const ramp = formRamp();
  const from = hero.x - ((tier - 1) * GAP) / 2;
  for (let i = 0; i < tier; i++) {
    vfx({ kind: "book", book: "orb", x: from + i * GAP, y: hero.y - ABOVE, ramp, size: SIZE, life: EVERY * 1.4 });
  }
}
