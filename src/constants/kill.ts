/**
 * Kill bursts thin out when many foes fall at once, so a crowd cleared in one blow stays readable and cheap to draw:
 * recent kills fade with a half-life of `halfLife` seconds; while fewer than `full` are recent each burst is whole,
 * past that it shrinks with their count, down to `least` of its particles. Bosses always burst whole.
 * Their light is capped: the bursts' glow, fading with the same half-life, never adds up past `light`, two thirds of a
 * boss burst's glow, so a minion's kill shines whole and many at once never wash the screen white.
 * `motes` and `smoke` are a whole burst's particles, for a big foe and for a minion.
 */
export const KILL_BURST = {
  halfLife: 0.25,
  full: 2,
  least: 0.15,
  light: 0.6,
  motes: { big: 32, minion: 8 },
  smoke: { big: 12, minion: 4 },
} as const;
