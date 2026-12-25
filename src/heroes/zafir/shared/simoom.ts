import { doAt, formRamp, strikeAround } from "../../../combat";
import { game, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { MoveCue } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { WORLD_TAG } from "./blows";
import { giveMomentum, MOMENTUM } from "./momentum";

const SIMOOM = {
  first: 0.3,
  last: 1.3,
  every: 0.1,
  reach: 150,
  pull: 240,
  eye: 70,
  power: 1,
  breaks: 0.25,
  endAt: 1.4,
  endPower: 5,
  chest: 18,
} as const;

function open(): void {
  const ramp = formRamp();
  vfx({ kind: "hush", life: 1.5, amount: 0.7 });
  vfx({ kind: "speedLines", x: hero.x, y: hero.y - SIMOOM.chest, life: 0.35, color: ramp[1] });
  vfx({ kind: "punch", x: hero.x, y: hero.y - SIMOOM.chest, zoom: 0.1, life: 0.45 });
  vfx({ kind: "book", book: "tornado", x: hero.x, y: hero.y - 40, ramp, size: 190, life: 1.1, delay: 0.25 });
  sfx.ultimate(3);
}

function churn(): void {
  for (const e of game.enemies) {
    if (e.hp <= 0 || e.rank === "boss" || Math.abs(e.x - hero.x) > SIMOOM.reach) {
      continue;
    }
    const step = Math.min(Math.abs(hero.x - e.x), SIMOOM.pull * SIMOOM.every);
    e.x += Math.sign(hero.x - e.x) * step;
  }
  strikeAround(
    hero.x,
    hero.y - SIMOOM.chest,
    SIMOOM.eye,
    { power: SIMOOM.power, breaks: SIMOOM.breaks, weight: "light", tag: WORLD_TAG },
    { kind: "burst", move: "burst" },
  );
  vfx({
    kind: "arc",
    x: hero.x,
    y: hero.y - SIMOOM.chest,
    face: hero.face,
    ramp: formRamp(),
    radius: SIMOOM.eye,
    from: game.t * 900,
    to: game.t * 900 + 220,
    width: 14,
    squash: 0.4,
    life: 0.14,
  });
  sfx.swing(1.4);
}

function close(after?: () => void): void {
  const ramp = formRamp();
  strikeAround(
    hero.x,
    hero.y - SIMOOM.chest,
    SIMOOM.reach,
    { power: SIMOOM.endPower, breaks: 3, launch: -260, weight: "crush", tag: WORLD_TAG },
    { kind: "burst", move: "burst" },
  );
  vfx({ kind: "ring", x: hero.x, y: hero.y - SIMOOM.chest, ramp, radius: SIMOOM.reach, life: 0.5, bend: 1 });
  vfx({ kind: "book", book: "groundWave", x: hero.x, y: hero.y, ramp, size: 220, life: 0.4 });
  vfx({ kind: "impactFrame", life: 0.08 });
  shake(0.4, 5);
  sfx.boom();
  giveMomentum(MOMENTUM.most);
  after?.();
}

export function simoomCues(after?: () => void): readonly MoveCue[] {
  const churns = Math.round((SIMOOM.last - SIMOOM.first) / SIMOOM.every);
  return [
    doAt(0.02, open),
    ...Array.from({ length: churns }, (_, i) => doAt(SIMOOM.first + i * SIMOOM.every, churn)),
    doAt(SIMOOM.endAt, () => close(after)),
  ];
}
