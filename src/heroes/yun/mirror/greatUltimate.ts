import { doAt, formRamp, strikeAround } from "../../../combat";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { MoveCue } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { throwFoe } from "./crash";

const CHEST = 18;
const PULLS = [0.3, 0.48, 0.66, 0.84, 1.02] as const;
const PULL = { radius: 200, power: 0.8, breaks: 0.5, pull: 0 } as const;
const LAST_AT = 1.24;
const LAST = { radius: 90, power: 5, breaks: 3, push: 360 } as const;

function open(): void {
  vfx({ kind: "hush", life: 1.5, amount: 0.75 });
  vfx({ kind: "punch", x: hero.x, y: hero.y - CHEST, zoom: 0.1, life: 0.5 });
  sfx.ultimate(3);
}

function gather(i: number): void {
  const ramp = formRamp();
  vfx({ kind: "book", book: "spin", x: hero.x, y: hero.y - CHEST, ramp, size: 150 - i * 18, life: 0.2, angle: i * 72 });
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp, radius: PULL.radius - i * 30, life: 0.2, bend: 0.3 });
  strikeAround(hero.x, hero.y - CHEST, PULL.radius, { ...PULL, weight: "light" }, { kind: "burst", move: "burst" });
  sfx.swing(1 + i * 0.08);
}

function turn(): void {
  const ramp = formRamp();
  const hits = strikeAround(
    hero.x,
    hero.y - CHEST,
    LAST.radius,
    { ...LAST, weight: "crush" },
    { kind: "burst", move: "burst" },
  );
  for (const { foe } of hits) {
    throwFoe(foe, Math.sign(foe.x - hero.x));
  }
  vfx({ kind: "book", book: "spin", x: hero.x, y: hero.y - CHEST, ramp, size: 210, life: 0.36 });
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp, radius: 190, life: 0.5, bend: 1 });
  vfx({ kind: "impactFrame", life: 0.07 });
  shake(0.38, 4.6);
  sfx.boom();
}

export const greatUltimateCues = (): readonly MoveCue[] => [
  doAt(0.02, open),
  ...PULLS.map((at, i) => doAt(at, () => gather(i))),
  doAt(LAST_AT, turn),
];
