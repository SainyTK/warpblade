import { fleck, glow, hairline, place, sparkle } from "../../../engine/frame";
import { blit } from "../../../engine/sprite";
import type { Point } from "../../../types/world";
import { WHITE } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { clamp } from "../../../utils/math";
import { LAMP_FIRE } from "../colors";
import { rackSprites } from "./rackSprites";
import { POWDER_SMOKE, TUBE_MOUTH, TUBE_X } from "./tubes";

export interface RackView {
  at: Point;
  refilled: number;
  sinceFired: number;
}

const ROCKET_SEAT = TUBE_MOUTH - 4;
const SLIDES_IN = 0.12;
const SMOKE = { seconds: 2.4, wisps: 6, rise: 22 } as const;
const FUSE = { sway: 1.5, sparks: 4 } as const;

function drawFuse({ x, y }: Point, t: number): void {
  const tipX = x + 17 + Math.sin(t * 2) * FUSE.sway;
  const tipY = y - 13;
  hairline(x + 13, y - 9, tipX, tipY, LAMP_FIRE[3]);
  sparkle(tipX, tipY, 2.5 + Math.sin(t * 24), WHITE, LAMP_FIRE[3], 0.7);
  for (let i = 0; i < FUSE.sparks; i++) {
    const u = (t * 2.2 + grain(i, 5)) % 1;
    fleck(tipX + (grain(i, 7) - 0.5) * 12 * u, tipY - 6 * u + 9 * u * u, LAMP_FIRE[3], 1 - u);
  }
}

function drawSmoke({ x, y }: Point, since: number): void {
  const left = clamp(1 - since / SMOKE.seconds);
  for (let i = 0; i < SMOKE.wisps; i++) {
    const u = (since * 0.7 + grain(i, 2)) % 1;
    const tube = TUBE_X[i % TUBE_X.length];
    fleck(x + tube + Math.sin(u * 5 + i) * 2, y - TUBE_MOUTH - u * SMOKE.rise, POWDER_SMOKE, (1 - u) * left);
  }
}

export function drawRack({ at, refilled, sinceFired }: RackView, t: number): void {
  const { rack, rockets } = rackSprites();
  const ready = refilled >= 1;
  place();
  if (ready) {
    glow(at.x, at.y - TUBE_MOUTH, 24, LAMP_FIRE[3], 0.3 + 0.1 * Math.sin(t * 2.6));
  }
  rockets.forEach((rocket, i) => {
    const slot = (i + 1) / rockets.length;
    const seated = clamp((refilled - slot + SLIDES_IN) / SLIDES_IN);
    if (seated > 0) {
      blit(rocket, at.x + TUBE_X[i], at.y - ROCKET_SEAT * seated, false);
    }
  });
  blit(rack, at.x, at.y, false);
  if (ready) {
    drawFuse(at, t);
  }
  if (sinceFired < SMOKE.seconds) {
    drawSmoke(at, sinceFired);
  }
  place();
}
