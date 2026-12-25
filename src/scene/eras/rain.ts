import { DEPTH } from "../../constants/depth";
import { WORLD_COLORS as WC } from "../../constants/palette";
import { BRAZIERS } from "../../constants/stage";
import { glow, place } from "../../engine/frame";
import { particles } from "../../game/state";
import { PK } from "../../types/particle";
import { hex } from "../../utils/color";
import { lerp } from "../../utils/math";
import { Rng } from "../../utils/rng";
import { drawFogBank, type FogBank } from "../fog";
import { boardwalk } from "../grounds";
import { scrollOf } from "../world";
import { paintClouds, SUN } from "./rain/clouds";
import { paintFloor } from "./rain/floor";
import { plankLedge } from "./rain/ledge";
import { drawBolt, drawTowerRims, drawWetFlash, lightningFlash } from "./rain/lightning";
import { drawMarshGlints, paintMarshFront, paintMarshNear } from "./rain/near";
import { RAIN_COLORS as RC, rainPalette } from "./rain/palette";
import { MARSH_TOWERS } from "./rain/ruins";
import { drawRunoff } from "./rain/runoff";
import { paintSlabs } from "./rain/slabs";
import { paintTowers } from "./rain/towers";
import { paintMist, paintVeils } from "./rain/veils";
import { drawPuddleLight, drawRain, drawSplashes, updateRain } from "./rain/weather";
import type { SceneDef } from "./sceneDef";

/** Waves 6 to 10: an overcast afternoon that builds from a grey drizzle into a dark storm with far lightning. */

const steam = new Rng(717);
/** the braziers burn low in the wet */
const BRAZIER_FIRE = 0.5;

const MARSH_FOG: FogBank = { y: 138, deep: 12, count: 5, strength: 0.26, drift: 4 };

export const rain: SceneDef = {
  palette: rainPalette,
  stars: 0,
  windows: 0.28,
  braziers: BRAZIER_FIRE,
  mist: 1,
  detail(paint, stream, k) {
    const P = rainPalette(k);
    paintClouds(paint, k);
    paintVeils(paint, stream(0), k, P);
    paintTowers(paint, stream(1), P);
    paintMist(paint, P);
    if (paint.upTo < DEPTH.floor) return;
    paintFloor(paint, stream(2), paint.arena ? BRAZIER_FIRE : 0);
    if (paint.arena) paintSlabs(paint, stream(3), P, BRAZIER_FIRE);
  },
  skyTravel: 250,
  towers: MARSH_TOWERS,
  danger: { color: hex("#8ab4a0"), most: 0.45 },
  ledge: plankLedge,
  ground: boardwalk,
  near: (sheet, k) => paintMarshNear(sheet, rainPalette(k)),
  front: (sheet, k) => paintMarshFront(sheet, rainPalette(k)),
  live(depth, t, k) {
    if (depth === DEPTH.mid) {
      drawTowerRims(t, k);
      drawFogBank(MARSH_FOG, rainPalette(k).mist, scrollOf(DEPTH.mid), t);
    }
    if (depth === DEPTH.near) drawMarshGlints(t);
    if (depth !== DEPTH.sky) return;
    if (k < 1) glow(SUN.x, SUN.y, 70, RC.sunGlow, 0.1 * (1 - k));
    drawBolt(t, k);
  },
  ambient(t, k, arena) {
    place();
    // the braziers sputter in the wet, their light catching and dropping
    for (const b of arena ? BRAZIERS : []) {
      const sputter = Math.max(0, Math.sin(t * 7.3 + b.x) * Math.sin(t * 2.9 + b.x * 0.3));
      glow(b.x, b.y - 8, 18, WC.brazierGlow, 0.12 * sputter);
    }
    drawWetFlash(t, k, arena);
    if (arena) drawPuddleLight(lightningFlash(t, k) / 0.32, k);
  },
  weather(t, k, arena) {
    drawRain(t, k);
    if (arena) drawRunoff(t, k);
    drawSplashes(arena);
  },
  update(dt, k, arena) {
    updateRain(dt, k, arena);
    if (!arena) return;
    // the rain hisses on the coals and sends up wisps of steam
    for (const b of BRAZIERS)
      if (steam.chance(dt * lerp(1.2, 3, k)))
        particles.spawn(PK.SMOKE, b.x + steam.range(-2, 2), b.y - 8, steam.range(-4, 4), -steam.range(6, 12), 0.9, {
          col: RC.steam,
          size: steam.range(1.5, 2.5),
        });
  },
  flash: lightningFlash,
};
