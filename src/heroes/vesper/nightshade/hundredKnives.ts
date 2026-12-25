import { doAt, formRamp, strikeFoe } from "../../../combat";
import { isBehind } from "../../../game/damage";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { MoveCue, MoveRun } from "../../../types/moves";
import { RAMPS, vfx } from "../../../vfx";
import { assassinate, assassinMark } from "./assassin";

const SIGHT = 200;
const MOST = 14;
const FIRST_AT = 0.32;
const EVERY = 0.055;
const HAND = 18;
const KNIFE = { at: 0, box: [0, 0, 0, 0], power: 1, push: 60 } as const;

const inSight = (e: Enemy): boolean => e.hp > 0 && Math.abs(e.x - hero.x) < SIGHT;

const marked = new WeakMap<MoveRun, Enemy[]>();

function open(run: MoveRun): void {
  const foes = game.enemies.filter(inSight).sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x));
  marked.set(run, foes.slice(0, MOST));
  vfx({ kind: "hush", life: 1.2, amount: 0.8 });
  vfx({ kind: "speedLines", x: hero.x, y: hero.y - HAND, life: 0.3, color: formRamp()[1] });
  sfx.ultimate(4);
}

function knife(run: MoveRun, i: number): void {
  const foe = marked.get(run)?.[i];
  if (!foe || foe.hp <= 0) {
    return;
  }
  const [x, y] = enemyCenter(foe);
  vfx({ kind: "line", x: hero.x, y: hero.y - HAND, toX: x, toY: y, width: 3, ramp: RAMPS.jade, life: 0.16 });
  const { at, box, ...blow } = assassinate({ ...KNIFE }, isBehind(foe, hero.x));
  strikeFoe(foe, blow, { kind: "burst", move: "burst" });
  assassinMark(foe);
  sfx.swing(1.5);
}

function close(): void {
  vfx({ kind: "impactFrame", life: 0.07 });
  shake(0.3, 3.5);
  sfx.boom();
}

/** a knife from hiding into every foe in sight */
export const hundredKnivesCues = (): readonly MoveCue[] => [
  doAt(0.02, open),
  ...Array.from({ length: MOST }, (_, i) => doAt(FIRST_AT + i * EVERY, (run) => knife(run, i))),
  doAt(FIRST_AT + MOST * EVERY + 0.05, close),
];
