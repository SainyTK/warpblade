import { doAt, formRamp, strike, strikeAround } from "../../../combat";
import { fxRng, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { MoveCue } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { recallAll } from "../shared/command";

const SWEEPS = 20;
const FIRST_AT = 0.3;
const EVERY = 0.05;
const WIDTH = 210;
const HALF = 7;
const SWEEP = { power: 1.3, breaks: 0.25 } as const;
const LAST_AT = 1.4;
const LAST = { radius: 120, power: 3.6, breaks: 2, push: 200 } as const;

function open(): void {
  vfx({ kind: "hush", life: 1.4, amount: 0.7 });
  vfx({ kind: "speedLines", x: hero.x, y: hero.y - 30, life: 0.35, color: formRamp()[1] });
  vfx({ kind: "punch", x: hero.x, y: hero.y - 17, zoom: 0.1, life: 0.45 });
  sfx.ultimate(4);
}

function sweep(i: number): void {
  const side = i % 2 === 0 ? 1 : -1;
  const y = hero.y - fxRng.range(6, 80);
  const from = hero.x - side * WIDTH;
  const to = hero.x + side * WIDTH;
  vfx({ kind: "line", x: from, y, toX: to, toY: y, width: 5, ramp: formRamp(), life: 0.14 });
  strike(
    [hero.x - WIDTH, y - HALF, hero.x + WIDTH, y + HALF],
    { ...SWEEP, push: 30 * side, weight: "heavy" },
    { kind: "burst", move: "burst", fromX: from },
  );
  sfx.swing(fxRng.range(1.1, 1.4));
}

function close(): void {
  const ramp = formRamp();
  strikeAround(hero.x, hero.y - 30, LAST.radius, { ...LAST, weight: "crush" }, { kind: "burst", move: "burst" });
  recallAll(2);
  vfx({ kind: "book", book: "cross", x: hero.x, y: hero.y - 30, ramp, size: 200, life: 0.36 });
  vfx({ kind: "ring", x: hero.x, y: hero.y - 30, ramp, radius: LAST.radius * 1.4, life: 0.45, bend: 1 });
  vfx({ kind: "impactFrame", life: 0.07 });
  shake(0.35, 4.5);
  sfx.boom();
}

export const heavenGateCues = (): readonly MoveCue[] => [
  doAt(0.02, open),
  ...Array.from({ length: SWEEPS }, (_, i) => doAt(FIRST_AT + i * EVERY, () => sweep(i))),
  doAt(LAST_AT, close),
];
