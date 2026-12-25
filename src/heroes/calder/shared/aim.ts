import { hero } from "../../../game/state";

export const CHEST = 18;
export const MUZZLE_AHEAD = 16;

export const muzzleX = (ahead = MUZZLE_AHEAD): number => hero.x + hero.face * ahead;

export const chestY = (): number => hero.y - CHEST;
