import { MINI_MOVES } from "../../constants/miniBoss";
import { GROUND } from "../../constants/stage";
import { sfx } from "../../services/audio";
import type { MiniBossDef, MiniMove } from "../../types/campaign";
import type { Enemy } from "../../types/enemy";
import { clampStageX, summonFoe } from "../adventure";
import { createRift, riftOpens } from "../effects/rift";
import { lightLook } from "../enemies/abyss/strikeLook";
import { createVoidPillar, PILLAR } from "../enemies/abyss/voidPillar";
import { createVoidSpikes, voidSpikesSettle } from "../enemies/abyss/voidSpikes";
import { createThorn, thornLands } from "../enemies/day/thorn";
import { enemyBox } from "../enemies/enemy";
import { kindOf } from "../enemies/kinds";
import { game, hero, rng } from "../state";
import { dust, shake } from "../world";

const raging = (e: Enemy): boolean => e.phase > 1;

const CALL_STAGGER = 0.2;

const settledAt = new WeakMap<Enemy, number>();

export const miniVolleySettled = (e: Enemy): number => settledAt.get(e) ?? Number.NEGATIVE_INFINITY;

function pillars(def: MiniBossDef, e: Enemy): number {
  const m = MINI_MOVES.pillars;
  const n = raging(e) ? m.enraged : m.count;
  const look = lightLook(def.light);
  for (let i = 0; i < n; i++) {
    const x = clampStageX(hero.x + (i - (n - 1) / 2) * m.gap + rng.range(-5, 5), 10);
    game.fx.push(createVoidPillar(x, i * m.beat, m.hit * e.power, look));
  }
  sfx.cast();
  return (n - 1) * m.beat + PILLAR.warn + PILLAR.hurts;
}

function spikes(def: MiniBossDef, e: Enemy): number {
  const m = MINI_MOVES.spikes;
  const n = raging(e) ? m.enraged : m.count;
  const look = lightLook(def.light);
  for (const dir of [-1, 1]) game.fx.push(createVoidSpikes(e.x + dir * m.start, dir, n, m.hit * e.power, look));
  shake(0.3, 3);
  sfx.boom();
  return voidSpikesSettle(n);
}

function call(def: MiniBossDef, e: Enemy): number {
  const m = MINI_MOVES.call;
  const n = raging(e) ? m.enraged : m.count;
  for (let i = 0; i < n; i++) {
    const type = def.adds[i % def.adds.length];
    const rift = kindOf(type).rift;
    const side = i % 2 ? 1 : -1;
    const x = clampStageX(hero.x + side * m.spread * (1 + Math.floor(i / 2) * 0.5), 20);
    const y = rift.y();
    game.fx.push(
      createRift(x, rift.riftY(y), rift.height, i * CALL_STAGGER, () =>
        game.enemies.push(summonFoe(type, x, y, m.xpShare)),
      ),
    );
  }
  sfx.surge();
  return riftOpens((n - 1) * CALL_STAGGER);
}

function thorns(_def: MiniBossDef, e: Enemy): number {
  const m = MINI_MOVES.thorns;
  const n = raging(e) ? m.enraged : m.count;
  const [, top] = enemyBox(e);
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? e.face : -e.face;
    const reach = m.near + ((m.far - m.near) * i) / (n - 1);
    const x = clampStageX(e.x + side * reach, 10);
    game.fx.push(createThorn(e.x + side * 4, top - 4, x, i * m.beat, m.hit * e.power));
  }
  dust(e.x, GROUND, 6);
  shake(0.15, 1.5);
  sfx.swingHeavy(0.6);
  return thornLands((n - 1) * m.beat);
}

const MOVES: Readonly<Record<MiniMove, (def: MiniBossDef, e: Enemy) => number>> = { pillars, spikes, call, thorns };

export function castMiniMove(def: MiniBossDef, e: Enemy, count: number): void {
  const move = def.moves[count % def.moves.length];
  settledAt.set(e, game.t + MOVES[move](def, e));
}
