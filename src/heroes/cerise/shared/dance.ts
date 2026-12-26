import { own, tech } from "../../../combat";
import { walks } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import type { MoveRun } from "../../../types/moves";
import { cutPassed } from "./common";
import { fillTempo, gainTempo } from "./tempo";

export interface DanceState {
  passFrom: number;
}

export const freshDance = (): DanceState => ({ passFrom: 0 });

export function passBegan(run: MoveRun): void {
  if (run.id === "pass") {
    own<DanceState>().passFrom = hero.x;
  }
}

const crossed = (from: number): boolean =>
  game.enemies.some((e) => e.hp > 0 && walks(e) && (e.x - from) * (e.x - hero.x) < 0);

export function passEnded(run: MoveRun, cap: number): void {
  if (run.id !== "pass") {
    return;
  }
  const from = own<DanceState>().passFrom;
  cutPassed(from);
  if (tech("ce_step") > 0 && crossed(from)) {
    gainTempo(cap);
  }
}

export function perfectStep(cap: number): void {
  if (tech("ce_step") > 1) {
    fillTempo(cap);
  }
}
