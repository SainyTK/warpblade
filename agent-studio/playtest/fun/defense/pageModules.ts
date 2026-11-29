import type { BigFoeKind, DefenseEnd } from "./types";

export interface FoeFields {
  type: string;
  hp: number;
  max: number;
}

export interface DefenseFields {
  stage: { id: string; name: string; boss: string };
  elapsed: number;
  end: DefenseEnd | null;
  crystal: { x: number; hp: number; max: number; lastHitAt: number };
  bigFoes: { foe: FoeFields; kind: BigFoeKind }[];
  bigFoeCall: number;
  packIn: number;
  swarm: unknown;
}

export interface DefenseModule {
  defense: DefenseFields | null;
}

export interface StateModule {
  game: { mode: string; t: number; enemies: FoeFields[]; fx: { rift?: unknown }[] };
  hero: { x: number; y: number; hp: number; state: string };
  progress: { level: number; picks: number; stats: { hp: number } };
}

export interface EnemiesModule {
  ENEMIES: Record<string, { name: string }>;
}
