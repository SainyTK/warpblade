import { ENERGY } from "../constants/duel";
import { HERO_START_X } from "../constants/hero";
import { EVADES } from "../constants/walk";
import { FX_SEED, GROUND, SEED } from "../constants/stage";
import { Lights } from "../engine/lights";
import { Particles } from "../engine/particles";
import { CHARACTERS } from "../heroes/roster";
import { armoryBonus, armoryToolBonus } from "../store/meta";
import type { CharacterDef } from "../types/character";
import type { GameState } from "../types/game";
import type { Hero } from "../types/hero";
import type { Progress } from "../types/progress";
import { freshBuild } from "../utils/build";
import { Rng } from "../utils/rng";
import { computeStats } from "../utils/stats";
import { BASE_FORM, formOf } from "../utils/forms";
import { emptyStream } from "../utils/waves";
import { objectMemory, rememberPerSeat } from "./seatMemory";

/** The one owner of everything that changes while playing. */
export const rng = new Rng(SEED);
export const fxRng = new Rng(FX_SEED);
export const particles = new Particles(fxRng);
export const lights = new Lights();
/** the hero being played; chosen on the hero screen before a run, and fixed for the run */
export let character: CharacterDef = CHARACTERS[0];

/** play as this hero from the next run on */
export function setCharacter(c: CharacterDef): void {
  character = c;
}

export const game: GameState = {
  mode: "play",
  t: 0,
  freeze: 0,
  shake: 0,
  amp: 0,
  flash: 0,
  slow: 0,
  stage: 1,
  wave: 0,
  lull: "toNext",
  waveTimer: 2,
  stream: emptyStream(),
  kills: 0,
  clock: 0,
  cleared: 0,
  clearedAt: 0,
  coins: 0,
  coinDrops: [],
  xpOrbs: [],
  shards: [],
  finale: "none",
  enemies: [],
  fx: [],
  pickups: [],
  blazes: [],
  numbers: [],
  banner: { text: "", time: 0 },
};

/** a run's start: level 1, the base class, no technique held */
export function freshProgress(): Progress {
  return {
    level: 1,
    xp: 0,
    picks: [],
    stats: computeStats(character, formOf(character, BASE_FORM), 1, armoryBonus()),
    build: freshBuild(armoryToolBonus()),
    heartShards: 0,
    manaShards: 0,
  };
}
export const progress: Progress = freshProgress();

/** a hero standing at the start, unhurt, with nothing remembered from an earlier run */
export function freshHero(stats: Progress["stats"]): Hero {
  return {
    x: HERO_START_X,
    y: GROUND,
    vx: 0,
    vy: 0,
    face: 1,
    ground: true,
    state: "idle",
    st: 0,
    hp: stats.hp,
    energy: ENERGY.start,
    burst: 0,
    inv: 0,
    jumps: 0,
    drop: 0,
    droppedPlatform: null,
    footing: 0,
    run: null,
    chain: 0,
    link: 0,
    airBlows: 0,
    evades: EVADES.most,
    evadeIn: 0,
    slip: 0,
    opening: 0,
    strideAt: 0,
    hitCount: 0,
    hitIdle: 0,
    rank: { level: 0, recent: [] },
    form: BASE_FORM,
    denied: { energy: 0, burst: 0, core: 0 },
    struckAt: Number.NEGATIVE_INFINITY,
  };
}
export const hero: Hero = freshHero(progress.stats);

rememberPerSeat(objectMemory(hero));
rememberPerSeat(objectMemory(progress));
rememberPerSeat({
  save: () => ({ coins: game.coins }),
  load(saved) {
    Object.assign(game, saved);
  },
});

/** at most this many fires burn on the floor at once */
const MAX_BLAZES = 24;
particles.onLand = (x, y) => {
  if (game.blazes.length < MAX_BLAZES) game.blazes.push({ x, y, life: 1.6, max: 1.6, tick: 0 });
};
