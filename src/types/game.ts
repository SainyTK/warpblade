import type { Effect } from "./effect";
import type { Enemy } from "./enemy";

export interface Pickup {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: number;
  kind: "energy" | "hp";
  done?: boolean;
}
/** a coin dropped by a foe: it falls and bounces, then flies to Kael */
export interface Coin {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: number;
  /** lying on a floor */
  rest: boolean;
  done?: boolean;
}
/** experience dropped by a slain foe: it falls and bounces like a coin, Kael picks it up by touch, and any left fly to him later */
export interface XpOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: number;
  /** experience it gives */
  value: number;
  /** lying on a floor */
  rest: boolean;
  done?: boolean;
}
export type ShardKind = "heart" | "mana";
export interface Shard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: number;
  kind: ShardKind;
  rest: boolean;
  done?: boolean;
}
/** a small fire left on the floor */
export interface Blaze {
  x: number;
  y: number;
  life: number;
  max: number;
  tick: number;
}
export type DamageTag = "normal" | "crit" | "back" | "air" | "burn" | "block" | "steel";
/** a word that pops without a number */
export type CueWord = "perfect" | "parry" | "broken" | "crush" | "execute" | "maxHp" | "maxEnergy";
/** a number that pops out of a struck foe */
export interface DamageNumber {
  x: number;
  y: number;
  vy: number;
  value: number;
  tag: DamageTag | CueWord;
  /** seconds since it popped */
  age: number;
  big: boolean;
  /** a hit a skill dealt on its own, drawn smaller and dimmer than the hero's own */
  quiet: boolean;
  /** its word already shows over the same foe on another number, so this one carries only its figure */
  bare: boolean;
  /** the foe it pops over, so later hits on it merge in; none for a word */
  foe: Enemy | null;
  life: number;
  kick: number;
  punch: number;
}
/** play runs the simulation; pick pauses it while a choice is open; clear is the end of the stage */
export type GameMode = "play" | "pick" | "clear";

export interface GameState {
  mode: GameMode;
  t: number;
  /** hit-stop: the simulation is frozen while this is above 0 */
  freeze: number;
  shake: number;
  amp: number;
  /** sky flash after lightning */
  flash: number;
  /** slow motion after a perfect dodge: the world runs slow while Kael does not */
  slow: number;
  stage: number;
  /** how strong and how quick foes are now, 1 to 30, set by the stage's clock */
  wave: number;
  kills: number;
  /** real seconds of play this run: menus and skill picks stop it */
  clock: number;
  /** coins picked up this run, banked when it ends */
  coins: number;
  coinDrops: Coin[];
  xpOrbs: XpOrb[];
  shards: Shard[];
  enemies: Enemy[];
  fx: Effect[];
  pickups: Pickup[];
  blazes: Blaze[];
  numbers: DamageNumber[];
  banner: { text: string; time: number };
}
