import type { Button } from "../types/moves";

export type CrystalHintId = "hold" | "gate" | "surge";
export type DuelHintId = "gold" | "red" | "steel" | "broken" | "burst";

export const HINT_SECONDS = 7;
export const HINT_START_SECONDS = 1.5;
export const DUEL_HINT_SECONDS = 2.6;
export const DUEL_HINT_TIMES = 3;
export const CORE_HINT_AT = 2;
export const HINT_NEAR = 90;

export const CRYSTAL_HINTS: Readonly<Record<CrystalHintId, { keys: string; touch: string }>> = {
  hold: {
    keys: "Hold the Warp crystal until the clock runs out",
    touch: "Hold the Warp crystal until the clock runs out",
  },
  gate: {
    keys: "Break the Rift gate to silence its side",
    touch: "Break the Rift gate to silence its side",
  },
  surge: {
    keys: "The Warp crystal glows. Stand beside it and press Down for Crystal Surge",
    touch: "The Warp crystal glows. Stand beside it and pull the stick down for Crystal Surge",
  },
};

export const DUEL_HINTS: Readonly<Record<DuelHintId, { text: string; button: Button }>> = {
  gold: { text: "Gold can be crushed", button: "heavy" },
  red: { text: "Red cannot be stopped", button: "evade" },
  steel: { text: "Steeled: crush it", button: "heavy" },
  broken: { text: "Broken: execute it", button: "heavy" },
  burst: { text: "Burst is ready", button: "burst" },
};
