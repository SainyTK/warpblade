import type { ScenePalette } from "../../../scene/eras/sceneDef";
import type { Color } from "../../../types/color";
import { hex, mix, ramp } from "../../../utils/color";

type PaletteSource = Record<keyof ScenePalette, string | readonly string[]>;

const UPPER: PaletteSource = {
  sky: ["#0c0d16", "#14131f", "#201a28", "#33202b", "#53282a", "#863824", "#c2561e"],
  starDim: "#6a2a16",
  starBright: "#ffb860",
  ridgeTop: "#5a2414",
  ridge: "#1e1012",
  towerRim: "#b0481c",
  towerTop: "#3a1c16",
  tower: "#2a1614",
  windowLit: "#ffb04a",
  windowLow: "#d8601e",
  windowDark: "#1a0e0e",
  groundLip: "#e8a874",
  groundEdge: "#8c5a42",
  stone: "#262a36",
  stoneTop: "#363c4c",
  mortar: "#1a1212",
  moss: "#7a2a10",
  mossTip: "#ff9a36",
  vine: "#2a1a18",
  slabLip: "#e2b48c",
  slabEdge: "#6a5a5c",
  slab: "#363d4d",
  slabUnder: "#0c0e16",
  ironLip: "#a88a7a",
  iron: "#4a3a36",
  ironEdge: "#1a1212",
  mist: "#ff6a26",
};

const DEEP: PaletteSource = {
  ...UPPER,
  sky: ["#160c14", "#241119", "#3a171d", "#5a1f1e", "#8a2f1c", "#c04a1a", "#f07a22"],
  ridgeTop: "#7a2e14",
  towerRim: "#d0581c",
  tower: "#2e1614",
  groundLip: "#f4b47a",
  slabLip: "#eebc8c",
  mist: "#ff5a1e",
};

const asColors = (v: string | readonly string[]): Color | readonly Color[] =>
  typeof v === "string" ? hex(v) : ramp(v as string[]);
const memo = new Map<number, ScenePalette>();

export function foundryPalette(k: number): ScenePalette {
  const known = memo.get(k);
  if (known) return known;
  const out = {} as Record<string, Color | readonly Color[]>;
  for (const key of Object.keys(UPPER) as (keyof ScenePalette)[]) {
    const a = asColors(UPPER[key]);
    const b = asColors(DEEP[key]);
    out[key] = Array.isArray(a) ? a.map((c, i) => mix(c, (b as Color[])[i], k)) : mix(a as Color, b as Color, k);
  }
  const palette = out as unknown as ScenePalette;
  memo.set(k, palette);
  return palette;
}

export const SCENE_COLORS = {
  rock: ramp(["#08080e", "#101018", "#191823", "#25222e"]),
  rockLit: ramp(["#4a1e12", "#8a3414", "#d0581c"]),
  vein: ramp(["#6a1e0c", "#c8481a", "#ff9a36"]),
  fall: ramp(["#8a240c", "#e0601c", "#ffb04a", "#fff0b8"]),
  farHall: ramp(["#241a24", "#2f212a", "#40292f", "#6a3a34"]),
  nearHall: ramp(["#0f0f18", "#171722", "#22212e", "#3a2c34"]),
  steel: ramp(["#10121b", "#1b1e2a", "#2a2f3e", "#424a5c", "#7a8498"]),
  hallRim: ramp(["#5a2010", "#9a3a14", "#e06a20"]),
  window: ramp(["#8a2a0c", "#e06a1c", "#ffb04a", "#ffe8a0"]),
  floorIron: ramp(["#0c0e16", "#171b26", "#232937", "#323a4c", "#4a5468"]),
  floorLip: ramp(["#4a4650", "#8a6a62", "#eab088", "#ffdcb0"]),
  grateGlow: ramp(["#3a0e06", "#8a240a", "#e0581a", "#ffa040"]),
  rivet: hex("#5e687c"),
  rivetLit: hex("#a8b2c4"),
  chain: ramp(["#0e0909", "#2a1c1a", "#4a3430", "#8a5a40"]),
  ember: ramp(["#ff6a1c", "#ffa040", "#ffe08a", "#fff6d0"]),
  ash: ramp(["#3a2e2c", "#5a4a46", "#8a7a74"]),
  heat: hex("#ff8a3a"),
  glow: hex("#ff6a1e"),
  hot: hex("#ffb04a"),
} as const;
