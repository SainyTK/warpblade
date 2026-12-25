import { boxFrom } from "../../../combat";
import { isBehind } from "../../../game/damage";
import { enemyBox, enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { boxHit } from "../../../game/world";
import type { Enemy } from "../../../types/enemy";
import type { HitSpec } from "../../../types/moves";
import { RAMPS, vfx } from "../../../vfx";

/** set on a move's run when it began from hiding */
export const ASSASSIN_RUN = 2;
export const ASSASSIN_TAG = "assassin";

const FRONT = 4;
/** with the engine's own share for a blow from behind, six times in all */
const BEHIND = 4.8;
const BREAKS = 3;
const FROM_BEHIND = 2;

function foesIn(spec: HitSpec): Enemy[] {
  const box = boxFrom(hero.x, hero.y, hero.face, spec.box);
  return game.enemies.filter((e) => e.hp > 0 && boxHit(box, enemyBox(e)));
}

const allBehind = (foes: readonly Enemy[]): boolean => foes.length > 0 && foes.every((e) => isBehind(e, hero.x));

/** a blow from hiding: four times as strong, six from behind, and it breaks */
export function assassinate(spec: HitSpec, behind: boolean): HitSpec {
  return {
    ...spec,
    power: spec.power * (behind ? BEHIND : FRONT),
    breaks: BREAKS,
    weight: "crush",
    tag: ASSASSIN_TAG,
  };
}

export const assassinBlow = (spec: HitSpec): HitSpec => assassinate(spec, allBehind(foesIn(spec)));

/** Nightshade's cuts strike twice as hard into a foe's back */
export function backstab(spec: HitSpec): HitSpec {
  return allBehind(foesIn(spec)) ? { ...spec, power: spec.power * FROM_BEHIND } : spec;
}

export function assassinMark(foe: Enemy): void {
  const [x, y] = enemyCenter(foe);
  vfx({ kind: "book", book: "cross", x, y, ramp: RAMPS.jade, size: 70, life: 0.24, face: hero.face });
  vfx({ kind: "line", x: x - 30, y: y - 18, toX: x + 30, toY: y + 18, width: 6, ramp: RAMPS.jade, life: 0.2 });
  vfx({ kind: "punch", x, y, zoom: 0.05, life: 0.22 });
}
