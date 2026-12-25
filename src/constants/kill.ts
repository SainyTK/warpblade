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
  motes: { big: 32, minion: 5 },
  smoke: { big: 12, minion: 0 },
  minionGlow: 0.3,
  minionReach: 34,
} as const;

export const BODY = {
  cap: 12,
  gravity: 760,
  bounce: 0.42,
  slide: 0.6,
  settleSpeed: 70,
  friction: 7,
  edge: 10,
  flash: 0.05,
  dark: 0.42,
  darkIn: 0.35,
  ember: 0.14,
  turnSteps: 24,
  wide: 1.15,
  light: { speed: 250, lift: 150, spin: 11, lie: 0.16, fade: 0.34, least: 0.45 },
  solid: { speed: 135, lift: 95, spin: 6, lie: 0.24, fade: 0.38, least: 0.55 },
  huge: { speed: 46, lift: 50, spin: 1.9, lie: 0.7, fade: 0.8, least: 1 },
  heavyBlow: 1.3,
  solidFrom: 0.35,
  hugeFrom: 0.75,
  limp: 0.25,
  jitter: 0.18,
  latest: 2.2,
  thud: { dust: 9, time: 0.18, amp: 3 },
  motes: 5,
} as const;

export const BODY_KNOCK = {
  speed: 70,
  reach: 0.85,
  perBody: 2,
  mostBodies: 2,
  share: 0.3,
  mostOfFoe: 0.4,
  push: 90,
  stun: 0.55,
  keep: 0.7,
} as const;
