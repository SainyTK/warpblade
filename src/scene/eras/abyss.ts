import { DEPTH } from "../../constants/depth";
import { hex, mix } from "../../utils/color";
import { drawFogBank, type FogBank } from "../fog";
import { bastion } from "../grounds";
import { scrollOf } from "../world";
import { drawAsh } from "./abyss/ash";
import { drawChunks } from "./abyss/chunks";
import { EMBER_GLOW } from "./abyss/colors";
import { drawEclipseLight } from "./abyss/eclipse";
import { drawVoidFlames } from "./abyss/flames";
import { spikedLedge } from "./abyss/ledge";
import { paintCitadelFront, paintCitadelNear } from "./abyss/near";
import { drawTearLight, paintAbyss } from "./abyss/paintAbyss";
import { TOWERS } from "./abyss/towers";
import { drawVeinLight } from "./abyss/veins";
import type { SceneDef, ScenePalette } from "./sceneDef";

/**
 * Waves 21 to 30: the ruins have fallen into the rift. A black sun burns over a near-black sky, a tear in the sky
 * widens, tower tops float loose and the floor cracks open, darker and more broken wave by wave. The floor lip and
 * slab lips stay light so the floor still reads. Everything that stands still is painted once on the plate, at the
 * frame's full detail, by paintAbyss.
 */

type Pair = readonly [string, string];
const P0_P1: Record<Exclude<keyof ScenePalette, "sky">, Pair> = {
  starDim: ["#1e1428", "#140c1a"],
  starBright: ["#a898b8", "#7a6474"],
  ridgeTop: ["#3e1a34", "#4e1428"],
  ridge: ["#140a16", "#0c060e"],
  towerRim: ["#5a2442", "#6a1c34"],
  towerTop: ["#2c1630", "#26101e"],
  tower: ["#0f0913", "#0a050c"],
  windowLit: ["#ff4a6a", "#ff3a50"],
  windowLow: ["#9a2040", "#8a1830"],
  windowDark: ["#06030a", "#05020a"],
  groundLip: ["#9a7aaa", "#8c6496"],
  groundEdge: ["#4e3462", "#462a52"],
  stone: ["#201628", "#1a1020"],
  stoneTop: ["#2c1e38", "#24162c"],
  mortar: ["#0c0610", "#08040a"],
  moss: ["#3a1a30", "#401424"],
  mossTip: ["#7a2a4a", "#8a2440"],
  vine: ["#2a1222", "#2a0e1a"],
  slabLip: ["#a282b2", "#9268a2"],
  slabEdge: ["#543868", "#4a2c5a"],
  slab: ["#261a32", "#1e1428"],
  slabUnder: ["#0a060e", "#080409"],
  ironLip: ["#5a4a5e", "#4e3e52"],
  iron: ["#241a26", "#1e141e"],
  ironEdge: ["#0a060e", "#080409"],
  mist: ["#6a2a54", "#7a2040"],
};
const SKY0 = ["#0b0611", "#110818", "#1c0b22", "#2e0f2c", "#481636", "#6a1e3e"];
const SKY1 = ["#070309", "#0d050d", "#1a0712", "#300a18", "#541020", "#861c2a"];

let cached: { k: number; p: ScenePalette } | null = null;
/** the palette at k, kept while k stays the same since the mist asks for it every frame */
function paletteAt(k: number): ScenePalette {
  if (cached?.k === k) return cached.p;
  const out: Partial<Record<keyof ScenePalette, unknown>> = {};
  for (const [key, [a, b]] of Object.entries(P0_P1)) out[key as keyof ScenePalette] = mix(hex(a), hex(b), k);
  out.sky = SKY0.map((a, i) => mix(hex(a), hex(SKY1[i]), k));
  cached = { k, p: out as ScenePalette };
  return cached.p;
}

const EMBER_HAZE: FogBank = { y: 140, deep: 14, count: 5, strength: 0.3, drift: 3 };

export const abyss: SceneDef = {
  palette: paletteAt,
  stars: (k) => Math.round(28 - k * 20),
  windows: 0.45,
  braziers: 0,
  mist: 0.7,
  detail: (paint, _r, k) => paintAbyss(paint, paletteAt(k), k),
  towers: TOWERS,
  danger: { color: hex("#ff5a4a"), most: 0.35 },
  ledge: spikedLedge,
  ground: bastion,
  near: (sheet, k) => paintCitadelNear(sheet, paletteAt(k), k),
  front: (sheet, k) => paintCitadelFront(sheet, paletteAt(k)),
  live(depth, t, k) {
    if (depth === DEPTH.sky) {
      drawEclipseLight(t, k);
      drawTearLight(t, k);
    } else if (depth === DEPTH.mid) {
      drawChunks(t);
      drawVeinLight(t, k);
      drawFogBank(EMBER_HAZE, mix(EMBER_GLOW, paletteAt(k).mist, 0.4), scrollOf(DEPTH.mid), t);
    }
  },
  ambient(t, _k, arena) {
    if (arena) drawVoidFlames(t);
  },
  weather: drawAsh,
};
