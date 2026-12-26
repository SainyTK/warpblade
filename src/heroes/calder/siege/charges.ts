import { own, strikeAround, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { SpriteView } from "../../../types/stageView";
import { RAMPS, vfx } from "../../../vfx";

const SECONDS = 12;
const CHARGE = { radius: 40, wide: 2, power: 3, breaks: 2, push: 130 } as const;
const BLINK = 9;
const SCALE = 0.7;
const SETS_OFF: ReadonlySet<string> = new Set(["beam", "engine", "mortar"]);

export interface ChargeState {
  charges: Map<Enemy, number>;
}

export const freshCharges = (): ChargeState => ({ charges: new Map() });

const charges = (): Map<Enemy, number> => own<ChargeState>().charges;

export function plantCharge(foe: Enemy): void {
  if (tech("ca_si_charge") > 0 && foe.hp > 0) {
    charges().set(foe, SECONDS);
  }
}

function setOff(foe: Enemy): void {
  if (!charges().delete(foe)) {
    return;
  }
  const deep = tech("ca_si_charge") > 1;
  const radius = CHARGE.radius * (deep ? CHARGE.wide : 1);
  const [x, y] = enemyCenter(foe);
  vfx({ kind: "book", book: "burstHeavy", x, y, ramp: RAMPS.amber, size: radius * 2.1, life: 0.26 });
  vfx({ kind: "ring", x, y, ramp: RAMPS.gold, radius, life: 0.28, bend: 0.8 });
  shake(0.16, 2.4);
  sfx.boom();
  const { power, breaks, push } = CHARGE;
  strikeAround(x, y, radius, { power, breaks, push }, { kind: "core", move: "charge" });
  if (!deep) {
    return;
  }
  for (const other of [...charges().keys()]) {
    if (Math.abs(other.x - foe.x) <= radius) {
      setOff(other);
    }
  }
}

export function setOffCharge(foe: Enemy, move: string | null): void {
  if (move !== null && SETS_OFF.has(move)) {
    setOff(foe);
  }
}

export function tickCharges(dt: number): void {
  for (const [foe, left] of charges()) {
    if (foe.hp <= 0 || left <= dt || !game.enemies.includes(foe)) {
      charges().delete(foe);
    } else {
      charges().set(foe, left - dt);
    }
  }
}

export function chargeViews(): SpriteView[] {
  return [...charges()].map(([foe, left]): SpriteView => {
    const [x, y] = enemyCenter(foe);
    return {
      sheet: "calder/siege",
      frame: "shell",
      x,
      y,
      face: 1,
      angle: 90,
      scaleX: SCALE,
      scaleY: SCALE,
      layer: "front",
      rim: Math.sin(left * BLINK) > 0 ? RAMPS.danger[1] : RAMPS.gold[2],
    };
  });
}
