import { detailCanvas, type SpriteCanvas } from "../../../../engine/sprite";
import type { Enemy } from "../../../../types/enemy";
import { FORGE } from "../../colors";
import { drawApron, drawArm, drawLegs, drawPauldron, drawTorso } from "./drawBody";
import { drawMaul, drawPool, drawShield, maulHand } from "./drawGear";
import { drawHelm } from "./drawHelm";
import { bodyFrame } from "./frame";
import { marshalPose, type Pt } from "./pose";

const canvas = detailCanvas(80, 68, 40, 62);

const FAR_GRIP = 0.14;
const NEAR_GRIP = 0.42;

export function drawForgeMarshal(e: Enemy, t: number): SpriteCanvas {
  const s = canvas;
  const time = t + e.seed;
  const p = marshalPose(e, time);
  const f = bodyFrame(p);
  const farHand = maulHand(p, FAR_GRIP);
  const nearHand: Pt = p.twoHands ? maulHand(p, NEAR_GRIP) : [p.shield[0] - 2.5, p.shield[1] - 3];
  const shouldered = p.head[0] < 0 && p.head[1] < -20;
  s.clear();
  if (shouldered) drawMaul(s, p);
  drawPauldron(s, f, false);
  drawArm(s, f, farHand, false);
  drawLegs(s, p);
  drawApron(s, f);
  drawTorso(s, f, p);
  drawPauldron(s, f, true);
  drawHelm(s, f, p);
  if (p.twoHands) drawShield(s, p);
  if (!shouldered) drawMaul(s, p);
  drawPool(s, p, time);
  drawArm(s, f, nearHand, true);
  if (!p.twoHands) drawShield(s, p);
  s.clipBelow(1);
  s.outline(FORGE.outline);
  return s;
}
