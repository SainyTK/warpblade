import { ellipseRing, fleck, glow, glowLine, hairline } from "../../../engine/frame";
import { WHITE } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { clamp } from "../../../utils/math";
import { RIFT, STEEL } from "../colors";
import { drawSword } from "../sword";
import type { SwordSite } from "./sites";

const BURIED = 6;
const FALL = { from: 0.94, height: 170 } as const;
const MOUND = [
  [-9, 1],
  [-5, 2.4],
  [0, 3],
  [5, 2.2],
  [9, 0.8],
] as const;
const MOTES = 5;

function mound(x: number, y: number): void {
  for (const [dx, tall] of MOUND) {
    hairline(x + dx - 2, y, x + dx, y - tall, STEEL[1]);
    hairline(x + dx, y - tall, x + dx + 2, y, STEEL[2]);
  }
}

function ribbon(x: number, y: number, t: number): void {
  for (let i = 0; i < 9; i++) {
    const sway = Math.sin(t * 2.2 - i * 0.55) * (0.4 + i * 0.28);
    hairline(
      x - 2 - i * 1.3,
      y + i * 0.5 + sway,
      x - 3.3 - i * 1.3,
      y + 0.5 + i * 0.5 + sway,
      i % 3 ? RIFT[2] : RIFT[3],
    );
  }
}

function ready(site: SwordSite, t: number, fresh: number): void {
  const { x, y, lean } = site;
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + x);
  mound(x, y);
  drawSword("old", { x, y: y + 2, angle: Math.PI / 2 + lean, buried: BURIED });
  ribbon(x - Math.sin(-lean) * 26, y - 26, t);
  for (let i = 0; i < MOTES; i++) {
    const u = (t * 0.5 + grain(i, x)) % 1;
    fleck(x + (grain(i, 3) - 0.5) * 16, y - u * 34, i % 2 ? RIFT[4] : WHITE, 1 - u);
  }
  ellipseRing(x, y, 11, 1.8, RIFT[3], 0.35 + 0.4 * pulse);
  glowLine(x, y - 34, x, y, 9, RIFT[3], 0.3 + 0.2 * pulse + fresh);
  glow(x, y - 16, 26, RIFT[3], 0.22 + 0.14 * pulse + fresh);
}

export function drawPlanted(site: SwordSite, share: number, since: number, t: number): void {
  const { x, y } = site;
  if (share >= 1) {
    ready(site, t, clamp(1 - since * 2));
    return;
  }
  mound(x, y);
  hairline(x - 1.5, y - 2, x + 1.5, y - 2, STEEL[0]);
  hairline(x - 9, y + 1.5, x - 9 + 18 * share, y + 1.5, RIFT[3], 0.8);
  if (share < FALL.from) {
    return;
  }
  const u = (share - FALL.from) / (1 - FALL.from);
  const at = y + 2 - (1 - u * u) * FALL.height;
  drawSword("old", { x, y: at, angle: Math.PI / 2 });
  glowLine(x, at - 80, x, at, 7, RIFT[4], 0.6);
  glow(x, y, 20 * u, RIFT[3], 0.5 * u);
}
