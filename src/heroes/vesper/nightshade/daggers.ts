import { addObject, formRamp, strikeFoe, tech } from "../../../combat";
import { isBehind } from "../../../game/damage";
import { enemyBox } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { boxHit } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { HitSpec, MoveRun } from "../../../types/moves";
import type { Box } from "../../../types/world";
import { ASSASSIN_RUN, assassinate } from "./assassin";
import { poisoned } from "./poison";

const SPEED = 470;
const RANGE = 180;
const FAR_RANGE = 320;
const FAR_GAIN = 0.8;
const HAND = 18;
const REACH = 6;
const ITEM_SHEET = "vesper/base";

export interface DaggerThrow {
  angle: number;
  power: number;
  breaks: number;
  stun?: number;
}

function firstFoe(box: Box, but: ReadonlySet<Enemy>): Enemy | null {
  return game.enemies.find((e) => e.hp > 0 && !but.has(e) && boxHit(box, enemyBox(e))) ?? null;
}

const range = (): number => (tech("ve_ns_pierce") > 1 ? FAR_RANGE : RANGE);

const flownGain = (flown: number): number => (tech("ve_ns_pierce") > 1 ? 1 + (FAR_GAIN * flown) / FAR_RANGE : 1);

function blowOn(foe: Enemy, shot: DaggerThrow, assassin: boolean, fromX: number): void {
  const breaks = tech("ve_ns_dagger") > 1 && poisoned(foe) ? Math.max(1, shot.breaks) : shot.breaks;
  const spec: HitSpec = {
    at: 0,
    box: [0, 0, 0, 0],
    power: shot.power,
    breaks,
    push: 30,
    stun: shot.stun,
    tag: "dagger",
  };
  const { at, box, ...blow } = assassin ? assassinate(spec, isBehind(foe, fromX)) : spec;
  strikeFoe(foe, blow, { kind: "heavy", move: "dagger", fromX });
}

function flyDagger(shot: DaggerThrow, assassin: boolean): void {
  const face = hero.face;
  const turn = (shot.angle * Math.PI) / 180;
  const vx = Math.cos(turn) * SPEED * face;
  const vy = -Math.sin(turn) * SPEED;
  let x = hero.x + face * 8;
  let y = hero.y - HAND;
  let flown = 0;
  const struck = new Set<Enemy>();
  const most = tech("ve_ns_pierce") > 0 ? 2 : 1;
  addObject({
    tag: "dagger",
    step(dt) {
      x += vx * dt;
      y += vy * dt;
      flown += SPEED * dt;
      const foe = firstFoe([x - REACH, y - REACH, x + REACH, y + REACH], struck);
      if (foe) {
        struck.add(foe);
        blowOn(foe, { ...shot, power: shot.power * flownGain(flown) }, assassin, x - Math.sign(vx));
      }
      return struck.size < most && flown < range();
    },
    views: () => [
      {
        sheet: ITEM_SHEET,
        frame: "dagger",
        x,
        y,
        face,
        angle: shot.angle,
        layer: "front",
        rim: formRamp()[1],
      },
    ],
  });
}

export function throwDaggers(run: MoveRun, shots: readonly DaggerThrow[]): void {
  for (const shot of shots) {
    flyDagger({ ...shot, power: shot.power * run.power }, run.n === ASSASSIN_RUN);
  }
  sfx.swing(1.4);
}
