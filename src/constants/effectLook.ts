/**
 * How damage numbers are drawn. A glyph pixel is `cell` image pixels a side: plain numbers and words at 2, crits at 3.
 * A hero's own number is white for its first `pop` seconds. The word over a number leaves after `wordShow`
 * seconds so the foe under it shows again; everything fades over its last `fade` seconds.
 */
export const NUMBER_LOOK = { cell: 2, bigCell: 3, pop: 0.05, wordShow: 0.4, wordFade: 0.1, fade: 0.15 } as const;

/** seconds the sky stays lit after a flash: a lightning strike, or the ultimate let loose at its top level */
export const SKY_FLASH = 0.16;
/** how much a flash lifts the screen at its peak, kept low so foes and their telegraphs read through it */
export const SKY_FLASH_LIGHT = 24;
/** storm arcs and void echoes from resonance: short, thin and dim, since they land on foes the hero already hit */
export const PROC_LOOK = {
  arcLife: 0.16,
  arcGlow: 0.25,
  arcLight: 14,
  arcLightStrength: 0.35,
  echoLife: 0.2,
  echoGlow: 0.18,
} as const;
/** the chance each step that a burning, shocked or chilled foe gives off a flame, a spark or a flake */
export const STATUS_PARTICLES = { burn: 0.12, shock: 0.1, chill: 0.05 } as const;
