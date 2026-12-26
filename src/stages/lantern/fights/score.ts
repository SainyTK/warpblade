import { disc, ellipseRing, glow, hairline, place, polygon } from "../../../engine/frame";
import { game } from "../../../game/state";
import type { ScriptBeat } from "../../../types/bossFight";
import type { Enemy } from "../../../types/enemy";
import { hex, WHITE } from "../../../utils/color";
import { clamp } from "../../../utils/math";
import { DRUM_SHOCK } from "../colors";

export type Note = "don" | "ka";

const INK = hex("#180808");
const KA_RED = hex("#f04a3c");
const KA_LIGHT = hex("#ffc8a0");
const PLAYED = hex("#5c4440");
const SCORE = { above: 82, apart: 15, size: 4.5, grows: 0.35, closing: 9, appears: 0.15, afterglow: 0.2 } as const;

function drum(x: number, y: number, size: number, played: boolean): void {
  disc(x, y, size + 1, INK, 1);
  disc(x, y, size, played ? PLAYED : DRUM_SHOCK[2], 1);
  disc(x, y, size * 0.68, played ? PLAYED : DRUM_SHOCK[3], 1);
  disc(x, y, size * 0.3, played ? INK : DRUM_SHOCK[1], 1);
}

function crash(x: number, y: number, size: number, played: boolean): void {
  const wide = size * 1.25;
  polygon(diamond(x, y, wide + 1.2), INK);
  polygon(diamond(x, y, wide), played ? PLAYED : KA_RED);
  polygon(diamond(x, y, wide * 0.5), played ? PLAYED : KA_LIGHT);
}

const diamond = (x: number, y: number, r: number): readonly (readonly [number, number])[] => [
  [x, y - r],
  [x + r, y],
  [x, y + r],
  [x - r, y],
];

function landings(beats: readonly ScriptBeat[]): number[] {
  let at = 0;
  return beats.map(({ wind, hold }) => {
    const lands = at + wind;
    at = lands + hold;
    return lands;
  });
}

export function showScore(drummer: Enemy, tune: readonly Note[], beats: readonly ScriptBeat[]): void {
  const lands = landings(beats);
  const ends = lands[lands.length - 1] + SCORE.afterglow;
  let t = 0;
  game.fx.push({
    update(dt) {
      t += dt;
      return drummer.hp > 0 && drummer.duel.broken <= 0 && t < ends;
    },
    draw() {
      place();
      const y = drummer.y - SCORE.above;
      const left = drummer.x - ((tune.length - 1) * SCORE.apart) / 2;
      const next = lands.findIndex((at) => t < at);
      hairline(left - 6, y, left + (tune.length - 1) * SCORE.apart + 6, y, DRUM_SHOCK[1], clamp(t / SCORE.appears));
      tune.forEach((note, i) => {
        const x = left + i * SCORE.apart;
        const from = i ? lands[i - 1] : 0;
        const near = i === next ? clamp((t - from) / (lands[i] - from)) : 0;
        const size = SCORE.size * clamp(t / SCORE.appears) * (1 + SCORE.grows * near);
        const draw = note === "don" ? drum : crash;
        draw(x, y, size, t >= lands[i]);
        if (i === next) {
          const ring = size + 2 + SCORE.closing * (1 - near);
          ellipseRing(x, y, ring, ring, WHITE, 0.3 + 0.7 * near);
          glow(x, y, 12, note === "don" ? DRUM_SHOCK[2] : KA_RED, 0.3 + 0.4 * near);
        }
      });
    },
  });
}
