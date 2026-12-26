import type { Enemy } from "../../../types/enemy";
import type { FoeAttack } from "../../../types/foeMoves";

export interface Acting {
  attack: FoeAttack;
  met: readonly Set<number>[];
  warned: number;
  cued: number;
  from: readonly [x: number, y: number];
  to: number;
}

const acts = new WeakMap<Enemy, Acting>();
const lastIds = new WeakMap<Enemy, string>();

export const actingOf = (e: Enemy): Acting | undefined => acts.get(e);

export const lastAttack = (e: Enemy): string | undefined => lastIds.get(e);

export const dropAttack = (e: Enemy): boolean => acts.delete(e);

export function takeAttack(e: Enemy, attack: FoeAttack): Acting {
  const acting: Acting = {
    attack,
    met: (attack.strikes ?? []).map(() => new Set<number>()),
    warned: 0,
    cued: 0,
    from: [e.x, e.y],
    to: e.x,
  };
  acts.set(e, acting);
  lastIds.set(e, attack.id);
  return acting;
}
