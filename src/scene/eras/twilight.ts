import { DEPTH } from "../../constants/depth";
import { WORLD_COLORS as WC } from "../../constants/palette";
import { BRAZIERS, MOON, W } from "../../constants/stage";
import { glow, place, px } from "../../engine/frame";
import { fxRng, particles } from "../../game/state";
import { PK } from "../../types/particle";
import { hex, mix, WHITE } from "../../utils/color";
import { drawFogBank, type FogBank } from "../fog";
import { runeSlabs } from "../grounds";
import { scrollOf } from "../world";
import { drawFireflies, drawMoon } from "./night";
import { paintMoon } from "./night/moon";
import type { SceneDef } from "./sceneDef";
import { PLANET_AT, PLANET_FROM, paintMoonRing, paintPlanet } from "./twilight/celestial";
import { FLAME_MAGIC, FLAME_NIGHT, MOON_HALO, PLANET_LIGHT } from "./twilight/colors";
import { veilAt } from "./twilight/growth";
import { type CrystalLight, paintGrowths } from "./twilight/growths";
import { paintIslands } from "./twilight/islands";
import { crystalLedge } from "./twilight/ledge";
import { drawFlames, drawGrowthLight, drawIslandLight, drawMotes, drawVeilLight } from "./twilight/life";
import { paintVeilFront, paintVeilNear } from "./twilight/near";
import { twilightPalette } from "./twilight/palette";
import { paintRunes } from "./twilight/runes";
import { paintSky } from "./twilight/skyPlate";
import { paintSlabLight, paintTowerStone, paintVeins } from "./twilight/stonework";
import { paintTears } from "./twilight/tears";

/** Waves 16 to 20: the moonlit ruins of the night under a veil that thins wave by wave, letting another world through. */

/** the brazier ember ramps for k = 0, .25, .5, .75, 1 */
const EMBERS = [0, 0.25, 0.5, 0.75, 1].map((k) => FLAME_NIGHT.map((c, i) => mix(c, FLAME_MAGIC[i], k)));
const haloAt = (k: number) => mix(WC.moonHalo, MOON_HALO, k);
/** the crystals painted on the plate now showing, for the frame's light */
let crystalLights: readonly CrystalLight[] = [];

const VEIL_FOG: FogBank = { y: 146, deep: 11, count: 5, strength: 0.26, drift: -3 };

export const twilight: SceneDef = {
  palette: twilightPalette,
  stars: (k) => Math.round(90 + 50 * k),
  windows: 0.5,
  // the shared braziers burn orange; this era draws its own flames, turning blue-violet
  braziers: 0,
  mist: 1,
  sky(bg, _r, k) {
    drawMoon(bg, haloAt(k));
  },
  detail(paint, stream, k) {
    const P = twilightPalette(k);
    const veil = veilAt(k);
    const horizon = P.sky[P.sky.length - 1];
    paintSky(paint, P, veil, haloAt(k));
    paintMoon(paint);
    paintTears(paint, stream(0), k);
    paintMoonRing(paint, k);
    paintPlanet(paint, k);
    if (paint.upTo >= DEPTH.far) paintIslands(paint, k, horizon);
    paintTowerStone(paint, P, veil);
    paintSlabLight(paint, veil);
    paintVeins(paint, stream(1), veil, horizon);
    paintRunes(paint, k, horizon);
    crystalLights = paintGrowths(paint, P, k);
  },
  danger: { color: hex("#d878e8"), most: 0.25 },
  ledge: crystalLedge,
  ground: runeSlabs,
  near: (sheet, k) => paintVeilNear(sheet, twilightPalette(k), k),
  front: (sheet, k) => paintVeilFront(sheet, twilightPalette(k)),
  live(depth, t, k) {
    if (depth === DEPTH.far) drawIslandLight(t, k);
    if (depth === DEPTH.mid) {
      drawGrowthLight(t, k, crystalLights);
      drawFogBank(VEIL_FOG, mix(twilightPalette(k).mist, MOON_HALO, 0.5), scrollOf(DEPTH.mid), t);
    }
    if (depth !== DEPTH.sky) return;
    glow(MOON.x, MOON.y, 60, mix(WC.moonGlow, MOON_HALO, k), 0.26);
    if (k >= PLANET_FROM) glow(PLANET_AT.x, PLANET_AT.y, 18, PLANET_LIGHT, 0.2 * k);
    drawVeilLight(t, k);
    for (let i = 0; i < 6; i++) if (Math.sin(t * 3 + i * 2.1) > 0.85) px((i * 97) % W, (i * 23) % 100, WHITE);
  },
  ambient(t, k, arena) {
    place();
    if (arena) drawFlames(t, k);
    drawFireflies(t, Math.round(12 * (1 - 0.6 * k)));
    drawMotes(t, k);
  },
  update(_dt, k, arena) {
    if (!arena) return;
    const sparks = EMBERS[Math.round(k * 4)];
    for (const b of BRAZIERS)
      if (fxRng.chance(0.04))
        particles.spawn(PK.EMBER, b.x, b.y - 12, fxRng.range(-10, 10), -fxRng.range(20, 40), fxRng.range(0.8, 1.6), {
          sparks,
        });
  },
};
