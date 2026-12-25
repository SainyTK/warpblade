import { DEPTH, type Depth, PLATE_N, PLATE_W } from "../constants/depth";
import { BRAZIERS, GROUND, H, PLATFORMS } from "../constants/stage";
import { mix } from "../utils/color";
import { Rng } from "../utils/rng";
import { tintForDanger } from "./danger";
import { paletteAt, type SceneDef, type ScenePalette, starsAt } from "./eras/sceneDef";
import type { GroundPaint } from "./grounds";
import { DECORATED, developPlate, LAYER } from "./plate";
import { PlatePaint } from "./platePaint";
import { groundAt, ridgeAt, ridgeTopAt, skyAt } from "./terrain";
import { RUIN_TOWERS, roofRow, type Tower } from "./towerPlaces";

// each part draws from its own seeded stream, so an era's sky or star count never reshapes the towers or the moss
const SEEDS = { stars: 3, towers: 5, ground: 7, platforms: 9, sky: 11, decorate: 13, detail: 17 } as const;
const PART_STRIDE = 101;
const WINDOW_DROP = 3;

function sky(bg: Uint32Array, P: ScenePalette, stars: number): void {
  const r = new Rng(SEEDS.stars);
  for (let y = 0; y < H; y++) for (let x = 0; x < PLATE_W; x++) bg[y * PLATE_W + x] = skyAt(x, y, P);
  for (let i = 0; i < stars; i++) {
    const x = r.int(0, PLATE_W - 1);
    const y = r.int(0, 110);
    bg[y * PLATE_W + x] = mix(P.starDim, P.starBright, r.range(0.35, 1) * (1 - y / 140));
  }
}

/** a far ridge */
function ridge(bg: Uint32Array, P: ScenePalette): void {
  for (let x = 0; x < PLATE_W; x++) for (let y = ridgeTopAt(x); y < GROUND; y++) bg[y * PLATE_W + x] = ridgeAt(x, y, P);
}

/** ruined spires rim lit on the right, some windows lit */
function towers(bg: Uint32Array, P: ScenePalette, places: readonly Tower[], windows: number): void {
  const r = new Rng(SEEDS.towers);
  for (const tower of places) {
    const [tx, tw, top] = tower;
    const broken = r.next() > 0.5;
    for (let x = tx; x < tx + tw && x < PLATE_W; x++) {
      const roof = roofRow(tower, x, broken);
      for (let y = roof; y < GROUND; y++)
        bg[y * PLATE_W + x] = x >= tx + tw - 2 ? P.towerRim : y === roof ? P.towerTop : P.tower;
    }
    for (let k = 0; k < 5; k++) {
      const wx = tx + r.int(2, tw - 4);
      const wy = top + r.int(8, 50);
      const roll = r.next();
      if (wy >= GROUND - 6 || wy < roofRow(tower, wx, broken) + WINDOW_DROP) continue;
      const lit = roll < windows;
      bg[wy * PLATE_W + wx] = lit ? P.windowLit : P.windowDark;
      bg[(wy + 1) * PLATE_W + wx] = lit ? P.windowLow : P.windowDark;
    }
  }
}

/** stone courses with a lit lip, moss along the top */
function ground(bg: Uint32Array, P: ScenePalette, paint: GroundPaint): void {
  const r = new Rng(SEEDS.ground);
  for (let y = GROUND; y < H; y++) for (let x = 0; x < PLATE_W; x++) bg[y * PLATE_W + x] = paint(x, y, P);
  for (let x = 0; x < PLATE_W; x++) {
    if (!r.chance(0.18)) continue;
    const h = r.int(1, 3);
    for (let k = 1; k <= h; k++) bg[(GROUND - k) * PLATE_W + x] = k === h ? P.mossTip : P.moss;
  }
}

/** stone slabs with hanging vines */
function platforms(bg: Uint32Array, P: ScenePalette): void {
  const r = new Rng(SEEDS.platforms);
  for (const p of PLATFORMS) {
    for (let y = p.y; y < p.y + 9; y++)
      for (let x = p.x0; x <= p.x1; x++) {
        const row = y - p.y;
        let c = row === 0 ? P.slabLip : row === 1 ? P.slabEdge : row === 8 ? P.slabUnder : P.slab;
        if (row > 1 && row < 8 && (x - p.x0) % 12 === 0) c = P.mortar;
        if (x === p.x0 || x === p.x1) c = P.slabUnder;
        bg[y * PLATE_W + x] = c;
      }
    for (let x = p.x0 + 2; x < p.x1 - 1; x++) {
      if (!r.chance(0.12)) continue;
      const L = r.int(2, 7);
      for (let k = 0; k < L; k++) bg[(p.y + 9 + k) * PLATE_W + x] = k === L - 1 ? P.mossTip : P.vine;
    }
  }
}

/** the iron braziers on the slabs */
function braziers(bg: Uint32Array, P: ScenePalette): void {
  for (const b of BRAZIERS)
    for (let y = b.y - 6; y < b.y; y++)
      for (let x = b.x - 4; x <= b.x + 4; x++) {
        const row = y - (b.y - 6);
        const w = row < 2 ? 4 : row < 4 ? 3 : 1;
        if (Math.abs(x - b.x) > w) continue;
        bg[y * PLATE_W + x] = row === 0 ? P.ironLip : Math.abs(x - b.x) === w ? P.ironEdge : P.iron;
      }
}

export function buildBackground(
  def: SceneDef,
  k: number,
  arena: boolean,
  upTo: Depth,
): { plate: Uint32Array; layers: Uint8Array } {
  const bg = new Uint32Array(PLATE_N);
  const layers = new Uint8Array(PLATE_N);
  const before = new Uint32Array(PLATE_N);
  const painted = (note: (i: number) => void): void => {
    for (let i = 0; i < PLATE_N; i++) if (bg[i] !== before[i]) note(i);
    before.set(bg);
  };
  const part = (layer: number) => painted((i) => (layers[i] = layer));
  const P = paletteAt(def, k);
  sky(bg, P, starsAt(def, k));
  part(LAYER.sky);
  def.sky?.(bg, new Rng(SEEDS.sky), k);
  part(LAYER.celestial);
  if (upTo >= DEPTH.far) {
    ridge(bg, P);
    part(LAYER.ridge);
  }
  if (upTo >= DEPTH.mid) {
    towers(bg, P, def.towers ?? RUIN_TOWERS, def.windows);
    part(LAYER.tower);
  }
  if (upTo >= DEPTH.floor) {
    ground(bg, P, def.ground ?? groundAt);
    part(LAYER.ground);
  }
  if (arena && upTo >= DEPTH.floor) {
    platforms(bg, P);
    part(LAYER.slab);
    braziers(bg, P);
    part(LAYER.prop);
  }
  def.decorate?.(bg, new Rng(SEEDS.decorate), k);
  painted((i) => (layers[i] |= DECORATED));
  const plate = developPlate(bg, layers, P, !def.ground);
  def.detail?.(new PlatePaint(plate, layers, arena, upTo), (part) => new Rng(SEEDS.detail + part * PART_STRIDE), k);
  if (def.danger && k > 0) tintForDanger(plate, def.danger, k);
  return { plate, layers };
}
