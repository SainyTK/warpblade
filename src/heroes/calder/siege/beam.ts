import { addObject, formRamp, strike, tech } from "../../../combat";
import { stageBounds } from "../../../game/adventure";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { vfx } from "../../../vfx";
import { chestY, muzzleX } from "../shared/aim";
import { muzzleAt } from "../shared/shot";
import { cannon } from "../shared/sounds";
import { applyShell, shellRamp } from "./shells";

const LEVELS = [
  { power: 1.5, breaks: 1, half: 7, push: 60, recoil: 240 },
  { power: 2.8, breaks: 2, half: 10, push: 110, recoil: 330 },
  { power: 4.4, breaks: 3, half: 14, push: 180, recoil: 440 },
] as const;
const REACH = 360;
const AGAIN = 0.12;
const AHEAD = 24;

export const FULL_LEVEL = LEVELS.length;

const levelOf = (level: number) => LEVELS[Math.max(1, Math.min(FULL_LEVEL, level)) - 1];

function blast(x: number, y: number, face: number, level: number): void {
  const look = levelOf(level);
  const { left, right } = stageBounds();
  const end = face > 0 ? Math.min(right, x + REACH) : Math.max(left, x - REACH);
  const half = look.half * (tech("ca_si_beam") > 0 ? 2 : 1);
  const ramp = shellRamp();
  vfx({ kind: "line", x, y, toX: end, toY: y, width: half * 2, ramp, life: 0.2 + level * 0.04 });
  vfx({
    kind: "book",
    book: "beam",
    x: (x + end) / 2,
    y,
    face,
    ramp,
    size: Math.abs(end - x),
    stretch: (half * 2.4) / Math.abs(end - x || 1),
    life: 0.24,
  });
  vfx({ kind: "ring", x, y, ramp: formRamp(), radius: 14 + level * 8, life: 0.2, bend: 0.3 + level * 0.15 });
  muzzleAt(x, y, face, 0, 26 + level * 10);
  const hits = strike(
    [Math.min(x, end), y - half, Math.max(x, end), y + half],
    { power: look.power, breaks: look.breaks, push: look.push },
    { kind: "core", move: "beam", fromX: hero.x },
  );
  applyShell(
    hits.map((h) => h.foe),
    level,
  );
  if (level >= FULL_LEVEL) {
    shake(0.18, 2.6);
  }
  cannon();
}

export function fireBeam(level: number): void {
  const x = muzzleX(AHEAD);
  const y = chestY();
  const face = hero.face;
  hero.vx = -face * levelOf(level).recoil;
  blast(x, y, face, level);
  if (level < FULL_LEVEL || tech("ca_si_beam") < 2) {
    return;
  }
  let left = AGAIN;
  addObject({
    step(dt) {
      left -= dt;
      if (left > 0) {
        return true;
      }
      blast(muzzleX(AHEAD), chestY(), face, level);
      return false;
    },
  });
}
