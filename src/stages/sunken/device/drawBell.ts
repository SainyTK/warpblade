import { GROUND } from "../../../constants/stage";
import { ellipseRing, fleck, glow, place, sparkle } from "../../../engine/frame";
import { blit } from "../../../engine/sprite";
import type { SpriteImage } from "../../../types/sprite";
import { grain } from "../../../utils/grain";
import { COURT_LIGHT, SONG, TIDE } from "../colors";
import { BELL_HANG, bellSprites } from "./bellSprites";

export interface BellView {
  x: number;
  returned: number;
  sinceRung: number;
  face: number;
}

const SWING = { most: 0.55, every: 7.5, fades: 1.6, idle: 0.035, idlePace: 1.3 } as const;
const HALO = { radius: 24, pace: 2.2, motes: 5, rise: 30 } as const;
const RING_OUT = { seconds: 0.7, reach: 60 } as const;
const BELL_MIDDLE = BELL_HANG - 12;

function swingOf({ sinceRung, face, returned }: BellView, t: number): number {
  const rung = Math.sin(sinceRung * SWING.every) * SWING.most * Math.exp(-sinceRung * SWING.fades) * face;
  const idle = returned >= 1 ? Math.sin(t * SWING.idlePace) * SWING.idle : 0;
  return Number.isFinite(sinceRung) ? rung + idle : idle;
}

function lowerPart(image: SpriteImage, share: number): SpriteImage {
  const box = image.box ?? { x0: 0, y0: 0, x1: image.w - 1, y1: image.h - 1 };
  const y0 = Math.round(box.y1 + 1 - (box.y1 + 1 - box.y0) * share);
  return { ...image, box: { ...box, y0 } };
}

function drawReady(x: number, t: number): void {
  const beat = 0.5 + 0.5 * Math.sin(t * HALO.pace);
  glow(x, GROUND - BELL_MIDDLE, HALO.radius, SONG[2], 0.3 + 0.15 * beat);
  glow(x, GROUND - 4, HALO.radius * 0.8, COURT_LIGHT, 0.2);
  sparkle(x - 4, GROUND - BELL_HANG + 7, 2 + 2 * beat, SONG[4], SONG[3], 0.4 + 0.4 * beat);
  for (let i = 0; i < HALO.motes; i++) {
    const rise = (t * 0.35 + grain(i, 3)) % 1;
    fleck(x + (grain(i, 9) - 0.5) * 30, GROUND - 8 - rise * HALO.rise, SONG[3], (1 - rise) * 0.9);
  }
}

function drawRingOut(x: number, since: number): void {
  const u = since / RING_OUT.seconds;
  for (const lag of [0, 0.18]) {
    const k = u - lag;
    if (k > 0 && k < 1) {
      ellipseRing(x, GROUND - BELL_MIDDLE, k * RING_OUT.reach, k * RING_OUT.reach * 0.5, TIDE[3], 1 - k);
    }
  }
}

export function drawBell(view: BellView, t: number): void {
  const { frame, live, spent } = bellSprites();
  const lean = swingOf(view, t);
  place();
  if (view.returned >= 1) {
    drawReady(view.x, t);
  }
  blit(view.returned >= 1 ? live : spent, view.x, GROUND - BELL_HANG, false, { lean });
  if (view.returned > 0 && view.returned < 1) {
    blit(lowerPart(live, view.returned), view.x, GROUND - BELL_HANG, false, { lean });
  }
  blit(frame, view.x, GROUND, false);
  if (view.sinceRung < RING_OUT.seconds) {
    drawRingOut(view.x, view.sinceRung);
  }
  place();
}
