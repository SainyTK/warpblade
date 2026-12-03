import { detailCanvas, type SpriteCanvas } from "../../../../engine/sprite";
import { DAY_COLORS as DC } from "../../../../game/enemies/day/colors";
import type { Enemy } from "../../../../types/enemy";
import { drawHide, drawTail } from "./drawBody";
import { drawFarTusk, drawHead } from "./drawHead";
import { drawFarLegs, drawNearLegs } from "./drawLegs";
import { drawMane, drawSnares } from "./drawMane";
import { bodyFrame } from "./frame";
import { tuskPose } from "./pose";

const canvas = detailCanvas(84, 64, 42, 56);

export function drawBrambleTusk(e: Enemy, t: number): SpriteCanvas {
  const s = canvas;
  const time = t + e.seed;
  const p = tuskPose(e, time);
  const f = bodyFrame(p);
  s.clear();
  drawFarLegs(s, f, p);
  drawTail(s, f, p, time);
  drawFarTusk(s, f, p);
  drawHide(s, f, p, time);
  drawMane(s, f, p);
  drawHead(s, f, p);
  drawNearLegs(s, f, p);
  drawSnares(s, f, p, time);
  s.clipBelow(1);
  s.outline(DC.outline);
  return s;
}
