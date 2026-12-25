import { DEPTH } from "../../../constants/depth";
import { glow } from "../../../engine/frame";
import type { SceneDef } from "../../../scene/eras/sceneDef";
import { hex } from "../../../utils/color";
import { CLOCK } from "./clock";
import { drawBubbles, drawMotes, drawPages, drawTendrils } from "./drift";
import { paintFloor } from "./floor";
import { paintArchiveFront, paintArchiveNear } from "./near";
import { ARCHIVE_PALETTE, SCENE } from "./palette";
import { drawCandles, paintStacks } from "./stacks";
import { paintVault } from "./vault";
import { WINDOWS } from "./windows";

const WINDOW_GLOW = { radius: 30, most: 0.2 } as const;

export const archiveScene: SceneDef = {
  palette: ARCHIVE_PALETTE,
  stars: 0,
  windows: 0,
  braziers: 0,
  mist: 0.7,
  detail(paint, _r, k) {
    if (paint.upTo === DEPTH.sky) paintVault(paint, k);
    if (paint.upTo === DEPTH.mid) paintStacks(paint);
    if (paint.upTo === DEPTH.floor) paintFloor(paint);
  },
  near: paintArchiveNear,
  front: paintArchiveFront,
  solid: true,
  danger: { color: hex("#8f78e8"), most: 0.6 },
  live(depth, t, _k, arena) {
    if (depth === DEPTH.mid && !arena) drawCandles(t);
    if (depth !== DEPTH.sky) return;
    for (const w of WINDOWS) glow(w.x, (w.top + w.bottom) / 2, WINDOW_GLOW.radius, SCENE.shaftGlow, WINDOW_GLOW.most);
    glow(CLOCK.x, CLOCK.y, CLOCK.r + 10, SCENE.clockFace, 0.08 + Math.sin(t * 0.8) * 0.02);
    drawMotes(t);
    drawTendrils(t);
  },
  weather(t) {
    drawBubbles(t);
    drawPages(t);
  },
};
