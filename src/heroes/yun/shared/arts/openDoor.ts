import { giveEnergy, isBroken, own, tech } from "../../../../combat";
import { game } from "../../../../game/state";
import type { Enemy } from "../../../../types/enemy";
import type { Landed } from "../../../../types/moves";

const MORE_SECONDS = 1;
const ENERGY = 3;

export interface DoorState {
  brokenSeen: ReadonlySet<Enemy>;
}

export const freshDoor = (): DoorState => ({ brokenSeen: new Set() });

export function holdDoors(): void {
  if (tech("yu_door") === 0) {
    return;
  }
  const state = own<DoorState>();
  const broken = game.enemies.filter((e) => e.hp > 0 && isBroken(e));
  for (const foe of broken) {
    if (!state.brokenSeen.has(foe)) {
      foe.duel.broken += MORE_SECONDS;
      foe.stun = Math.max(foe.stun, foe.duel.broken);
    }
  }
  state.brokenSeen = new Set(broken);
}

export function feedFromBroken(hit: Landed): void {
  if (tech("yu_door") > 1 && !hit.broke && isBroken(hit.foe)) {
    giveEnergy(ENERGY);
  }
}
