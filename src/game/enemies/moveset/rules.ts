import type { FoeAttack } from "../../../types/foeMoves";

export const LEAST_LEAD = { gold: 0.36, red: 0.52 } as const;

function firstBlow(attack: FoeAttack): number {
  const starts = (attack.strikes ?? []).map((strike) => strike.from);
  return attack.wind + Math.min(0, ...starts);
}

export function checkAttacks(attacks: readonly FoeAttack[]): void {
  const ids = new Set(attacks.map((attack) => attack.id));
  for (const attack of attacks) {
    if (firstBlow(attack) < LEAST_LEAD[attack.color]) {
      throw new Error(`${attack.id} strikes ${firstBlow(attack)}s after a ${attack.color} tell`);
    }
    if (attack.then !== undefined && !ids.has(attack.then)) {
      throw new Error(`${attack.id} is followed by ${attack.then}, which the foe does not have`);
    }
  }
}
