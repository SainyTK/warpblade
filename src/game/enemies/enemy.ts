import { freshDuel } from "../../combat/duel/state";
import { ENEMIES } from "../../constants/enemies";
import { GROUND } from "../../constants/stage";
import { RANK_HP } from "../../constants/waves";
import { runRates } from "../../store/meta";
import type { Enemy, EnemyType, FoeScale } from "../../types/enemy";
import type { Box } from "../../types/world";
import { waveScale } from "../../utils/progression";
import { rng } from "../state";
import { kindOf } from "./kinds";

export const enemyBox = (e: Enemy): Box => kindOf(e.type).box(e);
export const enemyCenter = (e: Enemy): [number, number] => kindOf(e.type).center(e);
export function enemyHalfWidth(e: Enemy): number {
  const [left, , right] = enemyBox(e);
  return (right - left) / 2;
}
/** whether the foe stands on the floor rather than floating */
export const walks = (e: Enemy): boolean => !kindOf(e.type).flies;

/** a foe scaled to the wave it comes in, mini bosses and the Warden tougher still by their rank */
export function makeEnemy(type: EnemyType, x: number, y: number, wave: number, xpShare = 1): Enemy {
  const scale = waveScale(wave);
  const rates = runRates();
  return makeScaledEnemy(type, x, y, {
    hp: scale.hp * rates.foeHp,
    damage: scale.damage * rates.foeDamage,
    xp: Math.round(ENEMIES[type].xp * scale.xp * xpShare),
  });
}

export function makeScaledEnemy(type: EnemyType, x: number, y: number, scale: FoeScale): Enemy {
  const def = ENEMIES[type];
  return makeFoe(type, x, y, { ...scale, hp: Math.round(def.hp * scale.hp * RANK_HP[def.rank]) });
}

export function makeFoe(type: EnemyType, x: number, y: number, stats: FoeScale): Enemy {
  const def = ENEMIES[type];
  const kind = kindOf(type);
  const hp = stats.hp;
  return {
    type,
    rank: def.rank,
    x,
    y: kind.flies ? y : GROUND,
    vx: 0,
    vy: 0,
    hp,
    max: hp,
    state: kind.rest,
    st: 0,
    cd: kind.firstCooldown(),
    face: -1,
    turn: 0,
    flash: 0,
    skillFlashAt: Number.NEGATIVE_INFINITY,
    struck: "light",
    frozen: 0,
    burn: 0,
    burnTick: 0,
    burner: null,
    shock: 0,
    stun: 0,
    air: false,
    airTime: 0,
    seed: rng.range(0, 9),
    side: rng.chance(0.5) ? 1 : -1,
    power: stats.damage,
    xp: stats.xp,
    phase: 1,
    elite: false,
    chill: 0,
    stacks: [],
    marks: [],
    airHits: 0,
    evadeCd: 0,
    stagger: 0,
    armored: def.rank !== "minion",
    halt: 0,
    pinned: 0,
    blind: 0,
    duel: freshDuel(Math.floor(rng.range(0, 6))),
    fodder: false,
    ax: 0,
    ay: 0,
    n: 0,
  };
}
