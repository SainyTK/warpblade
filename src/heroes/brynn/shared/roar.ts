import { formRamp, strikeAround } from "../../../combat";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";

const CHEST = 18;

/** a Roar: everything near staggers and is thrown back */
export function roarAround(radius: number, power: number): void {
  const ramp = formRamp();
  const y = hero.y - CHEST;
  strikeAround(hero.x, y, radius, { power, stun: 0.9, push: 220, breaks: 1 }, { kind: "core", move: "roar" });
  vfx({ kind: "ring", x: hero.x, y, ramp, radius, life: 0.32, bend: 0.8 });
  vfx({ kind: "ring", x: hero.x, y, ramp, radius: radius * 0.6, life: 0.24, bend: 0.4, delay: 0.06 });
  shake(0.22, 2.6);
  sfx.bossRoar();
}
