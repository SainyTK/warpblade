import type { Depth } from "../../constants/depth";
import type { Color, Ramp } from "../../types/color";
import type { PaintedUrls } from "../../types/paintedScene";
import type { Rng } from "../../utils/rng";
import type { DangerTint } from "../danger";
import type { GroundPaint } from "../grounds";
import type { LedgePaint } from "../ledge";
import type { PlatePaint } from "../platePaint";
import type { Tower } from "../towerPlaces";

/** the colors of the shared stage layout: sky, far ridge, ruined towers, stone floor, slabs and braziers */
export interface ScenePalette {
  /** top of the sky down to the horizon, in dithered bands */
  sky: Ramp;
  starDim: Color;
  starBright: Color;
  ridgeTop: Color;
  ridge: Color;
  towerRim: Color;
  towerTop: Color;
  tower: Color;
  windowLit: Color;
  windowLow: Color;
  windowDark: Color;
  groundLip: Color;
  groundEdge: Color;
  stone: Color;
  stoneTop: Color;
  mortar: Color;
  moss: Color;
  mossTip: Color;
  vine: Color;
  slabLip: Color;
  slabEdge: Color;
  slab: Color;
  slabUnder: Color;
  ironLip: Color;
  iron: Color;
  ironEdge: Color;
  /** the drifting floor mist, drawn in front of everything */
  mist: Color;
}

/** a seeded generator for one part of the detail, so a part draws the same whatever the parts before it did */
export type Stream = (part: number) => Rng;

/**
 * One era's look. The stage layout (ridge, towers, floor, slabs, braziers) is shared and drawn with the palette;
 * the hooks add what is the era's own. k runs from 0 at the era's first wave to 1 at its last, so an era can change
 * as it goes on. The static background is rebuilt when the wave changes and dissolves in over a couple of seconds.
 */
export interface SceneDef {
  palette: ScenePalette | ((k: number) => ScenePalette);
  /** stars in the sky, 0 for none; the night uses 90 */
  stars: number | ((k: number) => number);
  /** lit window chance in the towers, 0 to 1; the night uses 0.5 */
  windows: number;
  /** static: the sun or moon drawn over the sky, before the ridge and towers */
  sky?(bg: Uint32Array, r: Rng, k: number): void;
  /** static: drawn last, over the floor and slabs (puddles, crystals, cracks, roots) */
  decorate?(bg: Uint32Array, r: Rng, k: number): void;
  /**
   * static: drawn last on the finished picture at the frame's full detail, for anything finer than an art pixel.
   * The paint knows which layer each pixel belongs to, so detail can go only on the sky, the towers or the floor.
   */
  detail?(paint: PlatePaint, stream: Stream, k: number): void;
  /** how far the sky layer drifts over a whole stage, in art pixels, at most 260 so its strip never runs out */
  skyTravel?: number;
  /** the hue the whole picture leans toward as the boss comes near */
  danger?: DangerTint;
  /** how a ledge is painted, plain stone when left out */
  ledge?: LedgePaint;
  /** the floor's picture for each art pixel, stone courses when left out */
  ground?: GroundPaint;
  /**
   * the detail paints every pixel itself: it is called once for each depth, over the picture of the depths behind it,
   * and paints only what stands at that depth. A pixel that happens to match what is behind still belongs to its layer
   */
  solid?: boolean;
  painted?: PaintedUrls;
  /** the towers of the mid layer, when the scene stands its own in place of the ruins */
  towers?: readonly Tower[];
  /** static: the layer between the towers and the floor, painted alone on a clear sheet */
  near?(sheet: PlatePaint, k: number): void;
  /** static: dark shapes that pass in front of the fight along the top and bottom edges */
  front?(sheet: PlatePaint, k: number): void;
  /** each frame, right after a layer is drawn and placed to scroll with it, so nearer layers stand in front */
  live?(depth: Depth, t: number, k: number, arena: boolean): void;
  /** how strongly the braziers burn and glow, 0 for cold ones; the night uses 1 */
  braziers: number;
  /** each frame, light behind the actors: glows, fireflies, twinkling stars. Use engine/frame drawing after place() */
  ambient?(t: number, k: number, arena: boolean): void;
  /** each frame, in front of the actors and particles but behind the mist: rain, petals, motes, falling ash */
  weather?(t: number, k: number, arena: boolean): void;
  /** each simulation step, also behind the start menu: spawn particles such as rain splashes */
  update?(dt: number, k: number, arena: boolean): void;
  /** a whole-screen cold flash, 0 to 1, for lightning */
  flash?(t: number, k: number): number;
  /** how much the floor mist shows, 0 to 1; the night uses 1 */
  mist: number;
}

export const paletteAt = (d: SceneDef, k: number): ScenePalette =>
  typeof d.palette === "function" ? d.palette(k) : d.palette;
export const starsAt = (d: SceneDef, k: number): number => (typeof d.stars === "function" ? d.stars(k) : d.stars);
