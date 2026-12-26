import type { Enemy } from "../../../../types/enemy";

const REACH = 150;

const lenders = new WeakMap<Enemy, Enemy>();

const lends = (dynamo: Enemy): boolean => dynamo.hp > 0 && dynamo.duel.broken <= 0 && dynamo.stun <= 0;

export function shielded(e: Enemy): boolean {
  const dynamo = lenders.get(e);
  return !!dynamo && e.hp > 0 && lends(dynamo) && Math.abs(dynamo.x - e.x) <= REACH;
}

export const mayShield = (e: Enemy, dynamo: Enemy): boolean =>
  e !== dynamo &&
  e.type !== dynamo.type &&
  e.rank === "minion" &&
  e.type !== "riftgate" &&
  e.hp > 0 &&
  !shielded(e) &&
  Math.abs(e.x - dynamo.x) < REACH;

export function shield(e: Enemy, dynamo: Enemy): void {
  lenders.set(e, dynamo);
}
