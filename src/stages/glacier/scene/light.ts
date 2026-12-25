import { DEPTH, type Depth } from "../../../constants/depth";
import { fleck, glow, glowLine, hairline } from "../../../engine/frame";
import { grain } from "../../../utils/grain";
import { GLACIER as G } from "../colors";
import { FALLS, fallMiddle } from "./falls";
import { BEAST_EYE } from "./fossils";
import { auroraColor } from "./tone";
import { CRACKS, crackFoot, crackX } from "./vault";

const SHAFT_REACH = 120;
const SHAFT_LEAN = 0.42;

const FLOW = { streaks: 9, from: 22, to: 150, speed: 58, spread: 34 } as const;

function drawFlow(f: { x: number; w: number }, t: number): void {
  const drop = FLOW.to - FLOW.from;
  for (let i = 0; i < FLOW.streaks; i++) {
    const y = FLOW.from + ((t * (FLOW.speed + grain(i, f.x) * FLOW.spread) + grain(f.x, i) * drop) % drop);
    const across = (grain(i, f.x + 3) - 0.5) * f.w * 1.5;
    const long = 6 + grain(i, 9) * 9;
    hairline(
      fallMiddle(f, y) + across,
      y,
      fallMiddle(f, y + long) + across,
      y + long,
      i % 3 ? G.ice[7] : G.ice[4],
      0.7,
    );
  }
}

function drawEye(t: number): void {
  const eye = 0.5 + 0.5 * Math.sin(t * 0.45);
  glow(BEAST_EYE.x, BEAST_EYE.y, 7, G.aurora[3], 0.08 + eye * 0.1);
  fleck(BEAST_EYE.x - 0.5, BEAST_EYE.y, G.aurora[3], 0.3 + eye * 0.5);
}

export function drawCaveLight(depth: Depth, t: number, k: number): void {
  if (depth === DEPTH.far) drawEye(t);
  if (depth !== DEPTH.mid) return;
  const tint = auroraColor(k);
  const bright = auroraColor(k, 1.5);
  for (const cx of CRACKS) {
    const breathe = 0.5 + 0.5 * Math.sin(t * 0.7 + cx);
    const foot = crackFoot(cx);
    glow(crackX(cx, 4), 4, 24, tint, 0.2 + breathe * 0.1);
    glow(crackX(cx, foot), foot, 12, bright, 0.14 + breathe * 0.06);
    glowLine(cx, foot, cx - SHAFT_REACH * SHAFT_LEAN, foot + SHAFT_REACH, 10, tint, 0.04 + breathe * 0.03);
  }
  for (const f of FALLS) {
    drawFlow(f, t);
    for (let i = 0; i < 3; i++) {
      const y = (t * 18 + i * 52 + f.x) % 150;
      fleck(f.x + Math.sin(y * 0.2 + i) * f.w * 0.5, y, G.glint, 0.8);
      glow(f.x, y, 5, G.ice[6], 0.06);
    }
  }
}
