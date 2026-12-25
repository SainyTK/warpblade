export type HintId = "hold" | "gate" | "surge";

export const HINT_SECONDS = 7;
export const HINT_START_SECONDS = 1.5;

export const HINTS: Readonly<Record<HintId, { keys: string; touch: string }>> = {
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
