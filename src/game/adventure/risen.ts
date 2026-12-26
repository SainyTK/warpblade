import { RISEN } from "../../constants/defense";
import { PAL } from "../../constants/palette";
import { GROUND } from "../../constants/stage";
import { sfx } from "../../services/audio";
import type { Effect } from "../../types/effect";
import type { Enemy } from "../../types/enemy";
import { PK } from "../../types/particle";
import { createFloorRing } from "../effects/floorRing";
import { fxRng, game, lights, particles } from "../state";
import { type Defense, defense } from "./defense";
import { stageFoe } from "./foes";

const risen = new WeakSet<Enemy>();

export const isRisen = (e: Enemy): boolean => risen.has(e);

function stir(x: number): void {
  particles.spawn(PK.DUST, x + fxRng.range(-7, 7), GROUND, fxRng.range(-8, 8), -fxRng.range(10, 50), 0.6, {
    col: fxRng.pick([PAL.heal[1], PAL.heal[2]]),
    size: 1.6,
  });
}

function createRising(fallen: Enemy, run: Defense): Effect {
  let left: number = RISEN.after;
  return {
    update(dt) {
      left -= dt;
      if (fxRng.chance(dt * 24)) stir(fallen.x);
      if (left > 0) return defense === run && !run.end;
      const foe = stageFoe(fallen.type, fallen.x, fallen.y, run.band, 0, false, RISEN.toughness);
      risen.add(foe);
      game.enemies.push(foe);
      game.fx.push(createFloorRing(fallen.x, GROUND, 24, PAL.heal, 0.5));
      lights.add(fallen.x, GROUND - 12, 40, PAL.heal[2], 0.6, 0.5);
      sfx.surge();
      return false;
    },
    draw() {},
  };
}

export function mayRise(run: Defense, fallen: Enemy): void {
  const lesser = fallen.rank === "minion" && !fallen.elite && !risen.has(fallen);
  if (!lesser || run.end || !run.random.chance(run.mods.rises)) return;
  game.fx.push(createRising(fallen, run));
}

export function fellRisen(x: number, reach: number, slay: (e: Enemy) => void): number {
  const near = game.enemies.filter((e) => e.hp > 0 && risen.has(e) && Math.abs(e.x - x) <= reach);
  for (const e of near) slay(e);
  return near.length;
}
