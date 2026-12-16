import { CALLOUT } from "../constants/callout";
import { FEEDBACK_EDGE } from "../constants/effectColors";
import { PAL } from "../constants/palette";
import { RES } from "../constants/stage";
import { place, projectX, projectY, putImage } from "../engine/frame";
import { game } from "../game/state";
import { scale } from "../utils/color";
import { type Callout, calloutOver } from "./callouts";
import { drawFineText } from "./numberText";

const SHADE = 0.78;

function drawPlate(c: Callout, dx: number, dy: number): void {
  const x0 = (projectX(c.left) + dx) * RES;
  const y0 = (projectY(c.top) + dy) * RES;
  const x1 = (projectX(c.right) + dx) * RES;
  const y1 = (projectY(c.bottom) + dy) * RES;
  const edge = CALLOUT.border * RES;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const border = x < x0 + edge || x >= x1 - edge || y < y0 + edge || y >= y1 - edge;
      putImage(x, y, border ? FEEDBACK_EDGE : PAL.shadow[1], c.alpha * (border ? 1 : CALLOUT.plateAlpha));
    }
}

export function drawCallouts(): void {
  place();
  for (const e of game.enemies) {
    const c = calloutOver(e);
    if (!c) continue;
    const dx = Math.round(projectX(c.left)) - projectX(c.left);
    const dy = Math.round(projectY(c.top)) - projectY(c.top);
    drawPlate(c, dx, dy);
    const top = c.top + dy + CALLOUT.border + CALLOUT.pad;
    const mid = (c.left + c.right) / 2 + dx;
    drawFineText(c.word, mid, top, c.ink, scale(c.ink, SHADE), FEEDBACK_EDGE, c.cell, c.alpha);
  }
}
