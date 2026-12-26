import { FIELD } from "../constants/defense";
import { GROUND } from "../constants/stage";
import { LADDER_LEVELS } from "../constants/stageArc";
import type { Approach, LadderFoe, Pack, Patrol } from "../types/campaign";
import type { EnemyType } from "../types/enemy";
import type { Platform, Point } from "../types/world";

export const ledge = (x0: number, x1: number, y = GROUND): Platform => ({ x0, x1, y });
export const site = (x: number, y = GROUND): Point => ({ x, y });
export const walker = (x: number, elite = false, type?: EnemyType): Patrol => ({
  x,
  y: GROUND,
  kind: "ground",
  elite,
  type,
});
export const flyer = (x: number, y: number, type?: EnemyType): Patrol => ({ x, y, kind: "flyer", type });
export const pack = (hold: number, ...foes: [Patrol, ...Patrol[]]): Pack => ({ hold, foes });
export const cropOf = (approach: Approach): number => Math.max(0, Math.round(approach.length / 2) - FIELD.half);

export const field = (length: number, slabs: readonly Platform[]): Approach => ({
  roomCap: 0,
  parSeconds: 0,
  length,
  slabs,
  walls: [],
  arenaSlabs: [],
  packs: [],
  mentorSites: [site(length / 2)],
  spikes: [],
});

export type RungStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export const rung = (step: RungStep, ...foes: EnemyType[]): LadderFoe[] =>
  foes.map((foe) => ({ foe, level: LADDER_LEVELS[step - 1] }));

const SUPPORTS_AT_ONCE = 2;

export const supportRung = (step: RungStep, foe: EnemyType): LadderFoe[] =>
  rung(step, foe).map((entry) => ({ ...entry, most: SUPPORTS_AT_ONCE }));
