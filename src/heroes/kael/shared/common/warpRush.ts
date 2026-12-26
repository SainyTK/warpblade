import { ghost, own, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import type { Landed } from "../../../../types/moves";

export interface RushState {
  rush: number;
  rushGhostIn: number;
}

export const freshRush = (): RushState => ({ rush: 0, rushGhostIn: 0 });

const RUSH = { seconds: 4, more: 0.5, most: 8, pace: 1.2 } as const;
const GHOST = { every: 0.09, life: 0.14 } as const;

const rushing = (): boolean => own<RushState>().rush > 0;

export const rushPace = (): number => (rushing() ? RUSH.pace : 1);

export function rushLanded(hit: Landed): void {
  if (hit.kind !== "execute" || tech("k_rush") === 0) {
    return;
  }
  const state = own<RushState>();
  state.rush = Math.max(state.rush, RUSH.seconds);
}

export function rushFelled(): void {
  const state = own<RushState>();
  if (state.rush > 0 && tech("k_rush") > 1) {
    state.rush = Math.min(RUSH.most, state.rush + RUSH.more);
  }
}

export function tickRush(dt: number): void {
  const state = own<RushState>();
  if (state.rush <= 0) {
    return;
  }
  state.rush -= dt;
  state.rushGhostIn -= dt;
  if (state.rushGhostIn <= 0 && (hero.run || hero.state === "run")) {
    state.rushGhostIn = GHOST.every;
    ghost(GHOST.life);
  }
}
