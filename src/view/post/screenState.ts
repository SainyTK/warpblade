import type { Color } from "../../types/color";
import { HUSH, PUNCH, RINGS, VIEW } from "../constants";
import { isKind, type Live, progress } from "../effects/live";
import type { Projection } from "../projection";

export interface Ring {
  x: number;
  y: number;
  radius: number;
  amp: number;
  width: number;
}

export interface ScreenState {
  punch: { x: number; y: number; zoom: number };
  impact: { mode: number; color: Color | undefined };
  speed: { x: number; y: number; amount: number; color: Color; tick: number };
  hush: number;
  rings: Ring[];
  glow: boolean;
}

export const emptyScreen = (): ScreenState => ({
  punch: { x: 0, y: 0, zoom: 0 },
  impact: { mode: 0, color: undefined },
  speed: { x: 0, y: 0, amount: 0, color: 0, tick: 0 },
  hush: 0,
  rings: [],
  glow: false,
});

const punchEnvelope = (t: number): number =>
  t < PUNCH.rise ? 1 - (1 - t / PUNCH.rise) ** 2 : 1 - ((t - PUNCH.rise) / (1 - PUNCH.rise)) ** 1.5;

function hushEnvelope(live: Live): number {
  const rise = Math.min(1, live.age / HUSH.rise);
  const fall = Math.min(1, (live.life - live.age) / HUSH.fall);
  return Math.max(0, Math.min(rise, fall));
}

const ringRadius = (t: number): number => 0.15 + 0.85 * (1 - (1 - t) ** 3);

export function readScreen(all: readonly Live[], view: Projection, out: ScreenState): ScreenState {
  out.punch.zoom = 0;
  out.impact.mode = 0;
  out.speed.amount = 0;
  out.hush = 0;
  out.rings.length = 0;
  for (const live of all) {
    if (live.wait > 0) {
      continue;
    }
    const t = progress(live);
    if (isKind(live, "punch")) {
      const zoom = live.cue.zoom * punchEnvelope(t);
      if (zoom > out.punch.zoom) {
        out.punch = { x: view.x(live.cue.x), y: view.y(live.cue.y), zoom };
      }
    } else if (isKind(live, "impactFrame")) {
      out.impact.mode = t < 0.5 ? 1 : 2;
      out.impact.color = live.cue.color;
    } else if (isKind(live, "speedLines")) {
      out.speed.x = view.x(live.cue.x);
      out.speed.y = view.y(live.cue.y);
      out.speed.amount = Math.min(1, t / 0.15, (1 - t) / 0.3);
      out.speed.color = live.cue.color;
      out.speed.tick = live.seq * 31 + live.age;
    } else if (isKind(live, "hush")) {
      out.hush = Math.max(out.hush, live.cue.amount * hushEnvelope(live));
    } else if (isKind(live, "ring") && (live.cue.bend ?? 0) > 0) {
      const radius = live.cue.radius * VIEW.res * ringRadius(t);
      out.rings.push({
        x: view.x(live.cue.x),
        y: view.y(live.cue.y),
        radius,
        amp: (live.cue.bend ?? 0) * RINGS.bendPixels * (1 - t),
        width: Math.max(6, live.cue.radius * VIEW.res * RINGS.bendWidth),
      });
      if (out.rings.length > RINGS.most) {
        out.rings.shift();
      }
    }
  }
  return out;
}
