import { formRamp, slash } from "../../../combat";
import { fxRng, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import type { DrawGrade } from "../shared/drawMoves";

const CHEST = 18;
const SKY = 70;
const JAGS = 4;

/** a bolt drawn as a jagged run of short lines */
export function bolt(x0: number, y0: number, x1: number, y1: number, width: number, life: number): void {
  const ramp = formRamp();
  let px = x0;
  let py = y0;
  for (let i = 1; i <= JAGS; i++) {
    const k = i / JAGS;
    const jag = i === JAGS ? 0 : fxRng.range(-7, 7);
    const nx = x0 + (x1 - x0) * k + (y1 === y0 ? 0 : jag);
    const ny = y0 + (y1 - y0) * k + (y1 === y0 ? jag : 0);
    vfx({ kind: "line", x: px, y: py, toX: nx, toY: ny, width, ramp, life });
    px = nx;
    py = ny;
  }
}

/** a lightning line: a straight white core with a jagged bolt over it */
export function stormCut(grade: DrawGrade, reach: number): void {
  const perfect = grade === "perfect";
  const y = hero.y - CHEST;
  const x0 = hero.x + hero.face * 6;
  const x1 = hero.x + hero.face * reach;
  vfx({ kind: "line", x: x0, y, toX: x1, toY: y, width: perfect ? 4 : 2, ramp: formRamp(), life: 0.14 });
  slash({ radius: perfect ? 30 : 24, from: 60, to: -30, width: perfect ? 10 : 8, squash: 0.35, life: 0.1 });
  if (!perfect) {
    sfx.swing(grade === "tired" ? 0.85 : 1.25);
    return;
  }
  bolt(x0, y, x1, y, 2, 0.18);
  vfx({ kind: "book", book: "lightning", x: x1, y, ramp: formRamp(), size: 34, life: 0.16, angle: 90 });
  sfx.swingHeavy(1.5);
  sfx.thunder();
}

/** lightning falls on a point from the sky */
export function strikeDown(x: number, y: number, size = 1): void {
  bolt(x + fxRng.range(-10, 10), y - SKY, x, y, 3 * size, 0.16);
  vfx({
    kind: "book",
    book: "lightning",
    x,
    y: y - SKY / 2,
    ramp: formRamp(),
    size: SKY * size,
    stretch: 0.4,
    life: 0.18,
  });
  vfx({
    kind: "sparks",
    x,
    y,
    ramp: formRamp(),
    count: 6,
    angle: 90,
    spread: 120,
    speed: 160,
    gravity: 300,
    life: 0.2,
  });
}

/** the flash from one place to another */
export function flashLine(x0: number, y0: number, x1: number, y1: number): void {
  vfx({ kind: "line", x: x0, y: y0, toX: x1, toY: y1, width: 6, ramp: formRamp(), life: 0.16 });
  bolt(x0, y0, x1, y1, 2, 0.2);
  sfx.warp();
}

export function stormFlick(): void {
  sfx.swing(1.6);
}
