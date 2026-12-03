import { game } from "../../../../game/state";
import { waveScale } from "../../../../utils/progression";
import { TUSK } from "./constants";

export const goreWindTime = (chain: number): number =>
  (chain > 0 ? TUSK.turnWind : TUSK.wind) * waveScale(game.wave).windup;

export const hookWindTime = (): number => TUSK.hookWind * waveScale(game.wave).windup;

export const restCooldown = (roll: number): number =>
  (TUSK.rest[0] + (TUSK.rest[1] - TUSK.rest[0]) * roll) * waveScale(game.wave).cooldown;
