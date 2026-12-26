import { game } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";

const PRIEST = "sunpriest";
const WARD = { reach: 92, taken: 0.5 } as const;

const holdsWard = (e: Enemy): boolean => e.type === PRIEST && e.hp > 0 && e.stun <= 0 && e.duel.broken <= 0;

export const noonPriestOf = (e: Enemy): Enemy | undefined =>
  e.type === PRIEST ? undefined : game.enemies.find((o) => holdsWard(o) && Math.abs(o.x - e.x) <= WARD.reach);

export const shadedByNoon = (e: Enemy, damage: number): number =>
  e.rank === "minion" && noonPriestOf(e) ? damage * WARD.taken : damage;
