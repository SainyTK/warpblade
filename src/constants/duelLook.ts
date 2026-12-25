import { hex } from "../utils/color";

/** the colours of the duel, the same everywhere: gold can be answered, red cannot */
export const DUEL_INK = {
  gold: hex("#ffd45a"),
  goldHot: hex("#fff6cf"),
  red: hex("#ff3d4a"),
  redHot: hex("#ffd0c8"),
  steel: hex("#ffe9a0"),
  bar: hex("#ffb93c"),
  barEmpty: hex("#3a2a1c"),
  broken: hex("#8a7fb0"),
  key: hex("#fff6cf"),
  keyFace: hex("#2a1c3e"),
  keyEdge: hex("#ffd45a"),
} as const;

/** the glint as an attack begins, and the ring that beats until it lands */
export const TELL_LOOK = { glint: 0.3, arm: 9, beat: 7, ring: 1 } as const;

export const STEEL_LOOK = { ring: 1, shine: 11 } as const;

export const BREAK_BAR_LOOK = { gap: 1.5, width: 14, height: 1 } as const;

export const EXECUTE_PROMPT = { lift: 9, bob: 1.5, pace: 6 } as const;

export const RED_SHOT_LOOK = { change: 48 } as const;
