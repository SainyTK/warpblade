import { formRamp, slash } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import type { DrawGrade } from "../shared/drawMoves";

const CHEST = 18;

/** a pink line that sheds petals along its length */
export function petalCut(grade: DrawGrade, reach: number): void {
  const ramp = formRamp();
  const perfect = grade === "perfect";
  const y = hero.y - CHEST;
  const x0 = hero.x + hero.face * 6;
  const x1 = hero.x + hero.face * reach;
  vfx({ kind: "line", x: x0, y, toX: x1, toY: y, width: perfect ? 5 : 3, ramp, life: perfect ? 0.2 : 0.13 });
  slash({ radius: perfect ? 32 : 24, from: 80, to: -30, width: perfect ? 11 : 8, squash: 0.45, life: 0.14 });
  vfx({
    kind: "book",
    book: "petals",
    x: (x0 + x1) / 2,
    y,
    ramp,
    size: Math.abs(x1 - x0) * 0.8,
    stretch: 0.35,
    life: 0.45,
    face: hero.face,
    vx: hero.face * 30,
  });
  sfx.swing(perfect ? 1.4 : 1.15);
  if (perfect) {
    sfx.chime(10);
  }
}

/** a wound opens into a burst of petals */
export function petalBurst(x: number, y: number, count: number): void {
  const ramp = formRamp();
  vfx({ kind: "book", book: "petals", x, y, ramp, size: 26 + count * 7, life: 0.32, angle: hero.face * 20 });
  vfx({ kind: "line", x: x - 12, y: y - 8, toX: x + 12, toY: y + 8, width: 4, ramp, life: 0.14 });
  sfx.hit(false, 1.3);
}

/** a wound jumps from one foe to the next along a thin pink thread */
export function petalJump(x: number, y: number, toX: number, toY: number): void {
  vfx({ kind: "line", x, y, toX, toY, width: 2, ramp: formRamp(), life: 0.18 });
}

export function petalClick(): void {
  sfx.block();
  sfx.chime(2);
}

export function petalScatter(): void {
  vfx({
    kind: "book",
    book: "petals",
    x: hero.x,
    y: hero.y - 10,
    ramp: formRamp(),
    size: 44,
    life: 0.4,
    face: hero.face,
  });
}
