import { DEPTH, PLATE_FN, PLATE_FW, PLATE_N } from "../../constants/depth";
import { RES } from "../../constants/stage";
import { blit } from "../../engine/sprite";
import type { SpriteBox, SpriteImage } from "../../types/sprite";
import type { Platform } from "../../types/world";
import { Cutout } from "../cutout";
import { tintForDanger } from "../danger";
import { paletteAt, type SceneDef } from "../eras/sceneDef";
import { PlatePaint } from "../platePaint";
import { stoneLedge } from "./stone";

const PAD = { side: 8, top: 8, below: 26 } as const;

interface LedgeSprite {
  image: SpriteImage & { box: SpriteBox };
}

const painted = new Map<string, LedgeSprite>();
let paintedFor: SceneDef | null = null;

function paintLedge(p: Platform, def: SceneDef, k: number): LedgeSprite {
  const sheet = new PlatePaint(new Uint32Array(PLATE_FN), new Uint8Array(PLATE_N), false, DEPTH.floor);
  const wide = p.x1 - p.x0;
  const at = { x0: PAD.side, x1: PAD.side + wide, y: PAD.top, seed: p.x0 };
  (def.ledge ?? stoneLedge)(new Cutout(sheet), at, paletteAt(def, k));
  const w = (wide + PAD.side * 2) * RES;
  const h = (PAD.top + PAD.below) * RES;
  const d = new Uint32Array(w * h);
  for (let iy = 0; iy < h; iy++) d.set(sheet.plate.subarray(iy * PLATE_FW, iy * PLATE_FW + w), iy * w);
  if (def.danger && k > 0) tintForDanger(d, def.danger, k);
  const image = {
    w,
    h,
    ox: PAD.side * RES,
    oy: PAD.top * RES,
    res: RES,
    d,
    box: { x0: 0, y0: 0, x1: w - 1, y1: h - 1 },
  };
  return { image };
}

export function drawLedge(p: Platform, def: SceneDef, k: number): void {
  if (paintedFor !== def) painted.clear();
  paintedFor = def;
  const key = `${p.x0}:${p.x1}:${p.y}:${k}`;
  let sprite = painted.get(key);
  if (!sprite) {
    sprite = paintLedge(p, def, k);
    painted.set(key, sprite);
  }
  blit(sprite.image, p.x0, p.y, false);
}
