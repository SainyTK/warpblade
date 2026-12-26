import { ascended, own, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { chestY, muzzleX } from "../shared/aim";
import { fired, lastRound } from "../shared/fired";
import { takeRound } from "../shared/rounds";
import { fireShot } from "../shared/shot";
import { gunshot } from "../shared/sounds";
import { markFoe } from "./marks";
import { skipShot } from "./skip";

export interface DrawState {
  clock: number;
  shotAt: number;
  shooting: boolean;
}

const AHEAD = { reach: 220, half: 6, power: 1.6, push: 30 } as const;
const DOWN = { reach: 130, half: 9 } as const;
const SIGHT = { far: 200, marksFrom: 110, harder: 0.5 } as const;

export const freshDraw = (): DrawState => ({ clock: 0, shotAt: -1, shooting: false });

export const sinceShot = (): number => {
  const state = own<DrawState>();
  return state.shotAt < 0 ? Number.POSITIVE_INFINITY : state.clock - state.shotAt;
};

const gapTo = (foe: Enemy): number => Math.abs(foe.x - hero.x);

export const longSight = (foe: Enemy): number =>
  own<DrawState>().shooting && tech("ca_de_long") > 0 ? 1 + SIGHT.harder * Math.min(1, gapTo(foe) / SIGHT.far) : 1;

const marksFor = (foe: Enemy): number => (tech("ca_de_long") > 1 && gapTo(foe) >= SIGHT.marksFrom ? 2 : 1);

interface Barrel {
  dx: number;
  dy: number;
  x: number;
  y: number;
  reach: number;
  half: number;
}

function fire(barrel: Barrel): void {
  const hits = fireShot({
    ...barrel,
    blow: fired({ power: AHEAD.power, push: barrel.dy ? 0 : AHEAD.push }),
    kind: lastRound() > 1 ? "core" : "light",
    move: "pistol",
    pierce: tech("ca_de_fan") > 1,
    tracer: 2,
  });
  for (const { foe } of hits) {
    markFoe(foe, marksFor(foe));
  }
}

function pistol(barrel: Barrel, behind: Barrel): boolean {
  if (!takeRound()) {
    return false;
  }
  const state = own<DrawState>();
  state.shotAt = state.clock;
  state.shooting = true;
  fire(barrel);
  if (ascended("ca_akimbo")) {
    fire(behind);
  }
  state.shooting = false;
  gunshot(1.35);
  return true;
}

const levelBarrel = (side: number): Barrel => ({
  dx: hero.face * side,
  dy: 0,
  x: side > 0 ? muzzleX(14) : muzzleX(-14),
  y: chestY() - 2,
  reach: AHEAD.reach,
  half: AHEAD.half,
});

const uprightBarrel = (side: number): Barrel => ({
  dx: 0,
  dy: side,
  x: hero.x,
  y: side > 0 ? hero.y - 4 : chestY() - 16,
  reach: DOWN.reach,
  half: DOWN.half,
});

export const pistolAhead = (): boolean => pistol(levelBarrel(1), levelBarrel(-1));

export function pistolDown(): void {
  if (pistol(uprightBarrel(1), uprightBarrel(-1))) {
    skipShot();
  }
}
