import type { ArchiveFoe } from "../stages/archive/foes/ids";
import type { BlightFoe } from "../stages/blight/foes/ids";
import type { CitadelFoe } from "../stages/citadel/foes/ids";
import type { CraterFoe } from "../stages/crater/foes/ids";
import type { DunesFoe } from "../stages/dunes/foes/ids";
import type { FirstriftFoe } from "../stages/firstrift/foes/ids";
import type { FoundryFoe } from "../stages/foundry/foes/ids";
import type { GlacierFoe } from "../stages/glacier/foes/ids";
import type { HiveFoe } from "../stages/hive/foes/ids";
import type { LanternFoe } from "../stages/lantern/foes/ids";
import type { MarshFoe } from "../stages/marsh/foes/ids";
import type { MeridianFoe } from "../stages/meridian/foes/ids";
import type { MirrormereFoe } from "../stages/mirrormere/foes/ids";
import type { MoonlitFoe } from "../stages/moonlit/foes/ids";
import type { OrchardFoe } from "../stages/orchard/foes/ids";
import type { PrologueFoe } from "../stages/prologue/foes/ids";
import type { SkywayFoe } from "../stages/skyway/foes/ids";
import type { SunkenFoe } from "../stages/sunken/foes/ids";
import type { TheatreFoe } from "../stages/theatre/foes/ids";
import type { VeilFoe } from "../stages/veil/foes/ids";
import type { Duel } from "./duel";
import type { HitWeight } from "./hit";
/** night foes, the bosses, and the foes of each era: day, rain, twilight and abyss */
export type EnemyType =
  | "wisp"
  | "husk"
  | "shepherd"
  | "warden"
  | "thornback"
  | "moth"
  | "oakheart"
  | "mire"
  | "stormkite"
  | "boghulk"
  | "golem"
  | "sprite"
  | "stalker"
  | "eye"
  | "maw"
  | "sovereign"
  | "unblinking"
  | "riftgate"
  | "goldimp"
  | StageFoeType;

export type StageFoeType =
  | PrologueFoe
  | MarshFoe
  | MoonlitFoe
  | VeilFoe
  | FoundryFoe
  | GlacierFoe
  | SkywayFoe
  | BlightFoe
  | ArchiveFoe
  | CitadelFoe
  | FarFoeType;

export type FarFoeType =
  | SunkenFoe
  | LanternFoe
  | DunesFoe
  | OrchardFoe
  | MeridianFoe
  | TheatreFoe
  | CraterFoe
  | MirrormereFoe
  | HiveFoe
  | FirstriftFoe;
export type EnemyState =
  | "drift"
  | "walk"
  | "wind"
  | "lunge"
  | "swipe"
  | "recover"
  | "leap"
  | "volley"
  | "summon"
  | "dive"
  /** free states for era foes to use as they like */
  | "charge"
  | "hop"
  | "shoot"
  | "blink"
  | "burrow"
  | "beam";
/** minions come in waves, a mini boss every fifth wave, bosses at waves 20 and 30 and one more after the last wave */
export type EnemyRank = "minion" | "mini" | "boss";

export interface Enemy {
  type: EnemyType;
  rank: EnemyRank;
  /** flyers: body center. walkers: feet. */
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  max: number;
  state: EnemyState;
  st: number;
  cd: number;
  face: number;
  /** how long the hero has been on the side it is not facing */
  turn: number;
  flash: number;
  /** game time of the last flash from a hit that is not the hero's own blow */
  skillFlashAt: number;
  struck: HitWeight;
  frozen: number;
  burn: number;
  burnTick: number;
  /** in a co-op room, a mark for the hero who set it burning; null in solo play */
  burner: object | null;
  shock: number;
  /** knocked down or tripped: cannot act */
  stun: number;
  /** launched into the air: falls under gravity, cannot act, takes double damage */
  air: boolean;
  airTime: number;
  seed: number;
  /** which side of the hero a wisp circles to */
  side: number;
  /** scales its damage with the wave */
  power: number;
  xp: number;
  /** an elite: more HP, a gold glint, and a chest when it falls */
  elite: boolean;
  /** seconds left slowed by a skill's cold */
  chill: number;
  /** boss phase: 1, or 2 once it is enraged */
  phase: number;
  /** hits taken while airborne: each holds it up less */
  airHits: number;
  /** staggered by a hero's blow for this long: its action is cut and it cannot act (game/enemies/stagger.ts) */
  stagger: number;
  /** its feet are held for this long (burning ground, a brand): a walker stops walking and does not hurt by touch */
  halt: number;
  /** pinned to the floor for this long: held still, whatever its own step asks for */
  pinned: number;
  /** blinded for this long: it neither turns nor starts a wind-up at a hero (game/enemies/awareness.ts) */
  blind: number;
  duel: Duel;
  fodder: boolean;
  /** free scratch values for a foe's own behavior: a target, a timer, a charge count */
  ax: number;
  ay: number;
  n: number;
  title?: string;
}

export interface FoeScale {
  hp: number;
  damage: number;
  xp: number;
}
