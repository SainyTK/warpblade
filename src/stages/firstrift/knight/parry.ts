import { game } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { RAMPS, vfx } from "../../../vfx";

export const PARRY = { wind: 1.3, answersIn: 0.44 } as const;

const CHEST = 22;

interface Guard {
  attack: number;
  hp: number;
  met: boolean;
}

const guards = new WeakMap<Enemy, Guard>();

export function raiseGuard(e: Enemy): void {
  guards.set(e, { attack: e.duel.attacks, hp: e.hp, met: false });
  vfx({ kind: "ring", x: e.x + e.face * 8, y: e.y - CHEST, ramp: RAMPS.gold, radius: 18, life: 0.3 });
}

const standing = (e: Enemy): Guard | null => {
  const guard = guards.get(e);
  return guard && e.state === "wind" && guard.attack === e.duel.attacks ? guard : null;
};

export const isParrying = (e: Enemy): boolean => {
  const guard = standing(e);
  return guard !== null && !guard.met && e.st < PARRY.wind - PARRY.answersIn;
};

export function answerParry(e: Enemy): void {
  const guard = standing(e);
  if (!guard || guard.met || e.hp >= guard.hp) {
    return;
  }
  guard.met = true;
  e.st = Math.max(e.st, PARRY.wind - PARRY.answersIn);
  game.freeze = Math.max(game.freeze, 0.05);
  vfx({ kind: "book", book: "cross", x: e.x + e.face * 12, y: e.y - CHEST, ramp: RAMPS.gold, size: 54, life: 0.2 });
  sfx.parry();
}
