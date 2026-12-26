import { NO_RUN_RATES } from "../constants/armory";
import type { StageMods } from "./stageArc";

export const NO_STAGE_MODS: StageMods = {
  hp: 1,
  damage: 1,
  pace: 1,
  coins: 1,
  heartChance: NO_RUN_RATES.hearts,
  crowd: 1,
  eliteEvery: Number.POSITIVE_INFINITY,
  heroGravity: 1,
  throws: 1,
  rises: 0,
  elitePairs: false,
  quickens: 0,
};
