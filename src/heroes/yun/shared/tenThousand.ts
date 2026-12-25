import { doAt, formRamp, strike } from "../../../combat";
import { fxRng, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { MoveCue } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { recallAll } from "./command";
import { dropSword } from "./swordRain";

const DROPS = 26;
const FIRST_AT = 0.3;
const EVERY = 0.04;
const NEAR = 24;
const FAR = 250;
const DROP = { power: 1.6, breaks: 0.3, kind: "burst", move: "burst", half: 14 } as const;
const LAST_AT = 1.38;
const LAST = { power: 4, breaks: 2, push: 170 } as const;

function open(): void {
  vfx({ kind: "hush", life: 1.4, amount: 0.7 });
  vfx({ kind: "speedLines", x: hero.x, y: hero.y - 40, life: 0.35, color: formRamp()[1] });
  vfx({ kind: "punch", x: hero.x, y: hero.y - 17, zoom: 0.1, life: 0.45 });
  sfx.ultimate(4);
}

function fall(i: number): void {
  const reach = NEAR + ((FAR - NEAR) * ((i * 7) % DROPS)) / DROPS;
  dropSword(hero.x + hero.face * (reach + fxRng.range(-8, 8)), hero.y, DROP);
}

function close(): void {
  const ramp = formRamp();
  const near = hero.x + hero.face * NEAR;
  const far = hero.x + hero.face * FAR;
  strike(
    [Math.min(near, far), hero.y - 90, Math.max(near, far), hero.y + 4],
    { ...LAST, weight: "crush" },
    { kind: "burst", move: "burst" },
  );
  recallAll(2);
  vfx({ kind: "book", book: "groundWave", x: (near + far) / 2, y: hero.y, ramp, size: FAR, life: 0.36 });
  vfx({ kind: "impactFrame", life: 0.07 });
  shake(0.35, 4.5);
  sfx.boom();
}

export const tenThousandCues = (): readonly MoveCue[] => [
  doAt(0.02, open),
  ...Array.from({ length: DROPS }, (_, i) => doAt(FIRST_AT + i * EVERY, () => fall(i))),
  doAt(LAST_AT, close),
];
