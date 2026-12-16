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

function drawPlate(c: Callout): void {
  const x0 = Math.round(projectX(c.left) * RES);
  const y0 = Math.round(projectY(c.top) * RES);
  const x1 = Math.round(projectX(c.right) * RES);
  const y1 = Math.round(projectY(c.bottom) * RES);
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
    drawPlate(c);
    const top = c.top + CALLOUT.border + CALLOUT.pad;
    drawFineText(c.word, (c.left + c.right) / 2, top, c.ink, scale(c.ink, SHADE), FEEDBACK_EDGE, c.cell, c.alpha);
  }
}
