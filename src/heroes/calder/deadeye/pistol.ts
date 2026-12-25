import { own, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { chestY, muzzleX } from "../shared/aim";
import { takeRound } from "../shared/rounds";
import { fireShot } from "../shared/shot";
import { gunshot } from "../shared/sounds";
import { markFoe } from "./marks";

export interface DrawState {
  clock: number;
  shotAt: number;
}

const AHEAD = { reach: 220, half: 6, power: 0.9, push: 30 } as const;
const DOWN = { reach: 130, half: 9 } as const;

export const freshDraw = (): DrawState => ({ clock: 0, shotAt: -1 });

export const sinceShot = (): number => {
  const state = own<DrawState>();
  return state.shotAt < 0 ? Number.POSITIVE_INFINITY : state.clock - state.shotAt;
};

function pistol(dx: number, dy: number, x: number, y: number, reach: number, half: number): boolean {
  if (!takeRound()) {
    return false;
  }
  const state = own<DrawState>();
  state.shotAt = state.clock;
  const { hits } = fireShot({
    x,
    y,
    dx,
    dy,
    reach,
    half,
    blow: { power: AHEAD.power, push: dy ? 0 : AHEAD.push },
    kind: "light",
    move: "pistol",
    pierce: tech("ca_de_fan") > 1,
    tracer: 2,
  });
  for (const { foe } of hits) {
    markFoe(foe);
  }
  gunshot(1.35);
  return true;
}

export const pistolAhead = (): boolean => pistol(hero.face, 0, muzzleX(14), chestY() - 2, AHEAD.reach, AHEAD.half);

export function pistolDown(): void {
  if (pistol(0, 1, hero.x, hero.y - 4, DOWN.reach, DOWN.half) && tech("ca_recoil") > 1) {
    hero.jumps = 0;
  }
}
