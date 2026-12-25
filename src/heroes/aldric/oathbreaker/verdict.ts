import { formRamp, strikeAround } from "../../../combat";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { swearVerdict } from "./wrath";

const ROAR = { radius: 90, power: 2, breaks: 2, push: 200 } as const;
const CHEST = 18;

export function openVerdict(): void {
  vfx({ kind: "hush", life: 0.8, amount: 0.75 });
  vfx({ kind: "speedLines", x: hero.x, y: hero.y - CHEST, life: 0.4, color: formRamp()[1] });
  sfx.ultimate(4);
}

/** Black Verdict: a roar that breaks the ring around him, and Wrath held full */
export function roar(): void {
  swearVerdict();
  const ramp = formRamp();
  strikeAround(
    hero.x,
    hero.y - CHEST,
    ROAR.radius,
    { power: ROAR.power, breaks: ROAR.breaks, push: ROAR.push, weight: "crush" },
    { kind: "burst", move: "verdict" },
  );
  vfx({ kind: "impactFrame", life: 0.07 });
  vfx({ kind: "punch", x: hero.x, y: hero.y - CHEST, zoom: 0.1, life: 0.45 });
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp, radius: ROAR.radius * 1.2, life: 0.45, bend: 1 });
  vfx({ kind: "book", book: "flame", x: hero.x, y: hero.y - 24, ramp, size: 110, life: 0.4 });
  shake(0.4, 5);
  sfx.boom();
}
