import { frame } from "../../../constants/hero";

/** the Rose Warden's job id, as the save and `heroJob()` name it */
export const WARDEN_JOB = "warden";

/** the Warden's guard: a firmer block than the Duelist's that lets less through for less stamina */
export const WARDEN_BLOCK = { chip: 0.3, cost: 16 } as const;

/**
 * Thorns in a foe: the stack's id, the most a foe carries, the seconds they stay after the newest, when and how fast they
 * blink before they fall, and how many a block, a parry and the warp's arrival thrust plant
 */
export const THORNS = {
  source: "ce_thorn",
  most: 3,
  last: 6,
  blinkFrom: 1,
  blinkRate: 6,
  block: 1,
  parry: 2,
  warp: 1,
} as const;

/**
 * how thorns sit in a foe: each `w` by `h` art pixels with a rose tip `tip` rows deep, `gap` apart, based `sink` below
 * the top of the foe's body so they stand on its outline, leaning `lean`
 */
export const THORN_LOOK = { w: 2, h: 4, tip: 2, gap: 2, sink: 2, lean: 1 } as const;

/**
 * A burst: each thorn deals `power` times attack; a white flash on its pixel for `flash` seconds, `flecks` petals and
 * splinters, a light of `light.radius` for `light.life` seconds. A foe that loses `full` thorns at once also shows a
 * floor ring of `ring` px and shakes the screen
 */
export const THORN_BURST = {
  power: 0.75,
  flash: 0.08,
  flecks: [4, 6],
  light: { radius: 14, life: 0.25 },
  full: 3,
  ring: 20,
  ringLife: 0.35,
  shake: [0.12, 1.6],
  pitch: 1.35,
} as const;

/** the charged tiers from this level up burst every thorn in their reach */
export const TIER_BURSTS_FROM = 3;

/** Bloom Riposte: the lunge's load cut to two frames, and a burst of `petals` crimson petals at the blade's tip */
export const BLOOM = { load: frame(2), petals: 6, tip: [20, -17], spread: 3 } as const;
