import type { CueWord, DamageTag } from "../types/game";
import { SHARD_GAIN } from "./vitals";

/** Damage numbers over the foes: how they merge, stack and stay readable when many hits land at once. */
export const DAMAGE_NUMBERS = {
  /** hits on the same foe within this many seconds of a number popping add into it */
  merge: 0.45,
  /** at most this many numbers show at once; the oldest quiet one, then the oldest plain one, then the oldest gives way */
  cap: 9,
  /** at most this many of them are a skill's quiet numbers, and at most `perFoe` sit over one foe; past either the
   *  oldest such number gives way */
  quietCap: 3,
  perFoe: 2,
  /** a new number moves up past numbers this recent until it overlaps none, in steps, at most this many times */
  stackFresh: 0.7,
  /** a number starts this far over the foe's head, clear of its HP bar */
  above: 12,
  stackStep: 5,
  stackTries: 8,
  /** seconds a number lives, plain and big */
  life: 0.7,
  bigLife: 0.9,
  /** rise speed, plain and big */
  rise: -45,
  bigRise: -60,
  /** numbers of a skill's own hits rise slower, so the hero's own hits read first */
  quietRise: -32,
  /** from this value on a number is drawn in thousands, as 123K */
  thousandsFrom: 100_000,
  kick: 0.09,
} as const;

/** a cue word gives way to the same word popping within this many art pixels of it */
export const CUE_REPEAT = { reach: 40 } as const;

export const NUMBER_PUNCH = { quiet: 0, plain: 0, heavy: 1, big: 1 } as const;

/** the word drawn over each kind of number; plain and burn hits carry none */
export const NUMBER_WORDS: Readonly<Record<DamageTag | CueWord, string>> = {
  normal: "",
  crit: "CRIT",
  back: "BACK",
  air: "AIR",
  burn: "",
  block: "BLOCK",
  break: "BREAK",
  shatter: "SHATTER",
  evade: "EVADE",
  perfect: "PERFECT",
  keen: "KEEN",
  parry: "PARRY",
  broken: "GUARD BROKEN",
  noMp: "NO MP",
  notReady: "NOT READY",
  reel: "REELING",
  maxHp: `+${SHARD_GAIN.heart} MAX HP`,
  maxMp: `+${SHARD_GAIN.mana} MAX MP`,
  kills: "KILLS",
};
/** how far above a number its word sits */
export const WORD_LIFT = 7;
