import type { ArtId, ElementId } from "./campaign";
import type { DrillSpellLook, ElementImpact, ElementProjectile } from "./drill";
import type { Enemy } from "./enemy";

export type ArtFigureUnit = "px" | "seconds" | "stacks" | "count" | "percent";

export interface ArtFigure {
  label: string;
  value: number;
  unit: ArtFigureUnit;
}

export interface ArtLevel {
  damageTimesAttack: number;
  radius: number;
  range: number;
  speed: number | null;
  delay: number;
  freeze: number;
  effects: readonly ArtFigure[];
}

export interface ArtDef {
  id: ArtId;
  name: string;
  text: string;
  element: ElementId;
  color: number;
  core: number;
  look: DrillSpellLook;
  levels: readonly [ArtLevel, ArtLevel, ArtLevel, ArtLevel, ArtLevel];
  status?(foe: Enemy, level: number): void;
  burst?(x: number, y: number, level: number): void;
  drawBolt?(bolt: ElementProjectile): void;
  drawImpact?(impact: ElementImpact): void;
}
