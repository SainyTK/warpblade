import { GROUND } from "../../../constants/stage";
import { disc, ellipseRing, glow, place } from "../../../engine/frame";
import { asFoe } from "../../../game/foeFx";
import { game } from "../../../game/state";
import type { Effect } from "../../../types/effect";
import type { Enemy } from "../../../types/enemy";
import { WHITE } from "../../../utils/color";
import { clamp, TAU } from "../../../utils/math";
import { SOUL_RAMP } from "../colors";
import { type Bead, drawBeads } from "./beads";

export interface ThrownBone {
  x: number;
  takenIn: number | null;
}

const INK = 0x0c0814;
const FALL = { seconds: 0.5, from: 150, turns: 2.5 } as const;
const LONG = 10;
const STANDS = 11;
const LEAN = 0.28;
const KNOB = 2.7;
const THICK = 1.7;
const SHAFT = 9;
const PIP = { gap: 6, lift: 32 } as const;
const [, , SOUL, SOUL_PALE] = SOUL_RAMP;

const over = (e: Enemy): boolean => e.hp <= 0 || e.stun > 0 || e.duel.broken > 0;

function drawBone(x: number, y: number, angle: number): void {
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  const at = (along: number, across: number, r: number): Bead => ({
    x: x + sin * along + cos * across,
    y: y - cos * along + sin * across,
    r,
  });
  const shaft = Array.from({ length: SHAFT }, (_, i) => at(((i + 0.5) / SHAFT - 0.5) * 2 * LONG, 0, THICK));
  const knobs = [-LONG, LONG].flatMap((end) => [at(end, -KNOB * 0.8, KNOB), at(end, KNOB * 0.8, KNOB)]);
  drawBeads([...shaft, ...knobs]);
}

function drawPips(x: number, order: number, hot: boolean): void {
  const y = GROUND - PIP.lift;
  for (let i = 0; i <= order; i++) {
    const at = x + (i - order / 2) * PIP.gap;
    disc(at, y, 2.6, INK, 1);
    disc(at, y, 1.8, hot ? WHITE : SOUL_PALE, 1);
  }
  glow(x, y, 9 + order * 2, SOUL, hot ? 0.7 : 0.3);
}

function createBone(e: Enemy, bone: ThrownBone, order: number, landsAt: number): Effect {
  let t = 0;
  return {
    update(dt) {
      t += dt;
      if (bone.takenIn !== null) {
        bone.takenIn -= dt;
      }
      return !over(e) && (bone.takenIn === null || bone.takenIn > 0);
    },
    draw() {
      const left = landsAt - t;
      if (left > FALL.seconds) {
        return;
      }
      place();
      if (left > 0) {
        const u = left / FALL.seconds;
        drawBone(bone.x, GROUND - STANDS - FALL.from * u, LEAN + u * FALL.turns * TAU);
        return;
      }
      const hot = bone.takenIn !== null;
      drawBone(bone.x, GROUND - STANDS + 3, LEAN + Math.sin(-left * 30) * 0.2 * clamp(1 + left * 4));
      ellipseRing(bone.x, GROUND, 10, 2, hot ? WHITE : SOUL, 0.8);
      drawPips(bone.x, order, hot);
    },
  };
}

export function throwBone(e: Enemy, x: number, order: number, landsAt: number): ThrownBone {
  const bone: ThrownBone = { x, takenIn: null };
  asFoe(() => game.fx.push(createBone(e, bone, order, landsAt)), e, "red");
  return bone;
}
