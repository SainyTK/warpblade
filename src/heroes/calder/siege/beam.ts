import { addObject, formRamp, strike, tech } from "../../../combat";
import { stageBounds } from "../../../game/adventure";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { vfx } from "../../../vfx";
import { chestY, muzzleX } from "../shared/aim";
import { beamTrail } from "../shared/beamTrail";
import { fired } from "../shared/fired";
import { muzzleAt } from "../shared/shot";
import { cannon } from "../shared/sounds";
import { applyShell, firedShells, shellRamp } from "./shells";

const LEVELS = [
  { power: 1.7, breaks: 1, half: 7, push: 60, recoil: 180 },
  { power: 3.1, breaks: 2, half: 10, push: 110, recoil: 260 },
  { power: 4.8, breaks: 3, half: 14, push: 160, recoil: 360 },
] as const;
const PULSE = { power: 3.4, breaks: 1.5, half: 9, push: 50, recoil: 50 } as const;
const REACH = 360;
const AGAIN = 0.12;
const AHEAD = 24;
const BEAM_SECONDS = 0.14;

export const FULL_LEVEL = LEVELS.length;

type Look = (typeof LEVELS)[number] | typeof PULSE;

const levelOf = (level: number): Look => LEVELS[Math.max(1, Math.min(FULL_LEVEL, level)) - 1];

function drawBeam(x: number, y: number, end: number, half: number, seconds: number): void {
  const shells = firedShells();
  const share = (half * 2) / shells.length;
  shells.forEach((shell, i) => {
    beamTrail(x, y - half + share * (i + 0.5), end, share, shellRamp(shell), seconds);
  });
}

function blast(x: number, y: number, face: number, level: number, look = levelOf(level), move = "beam"): void {
  const { left, right } = stageBounds();
  const end = face > 0 ? Math.min(right, x + REACH) : Math.max(left, x - REACH);
  const half = look.half * (tech("ca_si_beam") > 0 ? 2 : 1);
  drawBeam(x, y, end, half, BEAM_SECONDS + level * 0.05);
  vfx({ kind: "ring", x, y, ramp: formRamp(), radius: 14 + level * 8, life: 0.2, bend: 0.3 + level * 0.15 });
  muzzleAt(x, y, face, 0, 26 + level * 10);
  const hits = strike(
    [Math.min(x, end), y - half, Math.max(x, end), y + half],
    fired({ power: look.power, breaks: look.breaks, push: look.push }),
    { kind: "core", move, fromX: hero.x },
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

export function firePulse(): void {
  hero.vx = -hero.face * PULSE.recoil;
  blast(muzzleX(AHEAD), chestY(), hero.face, 1, PULSE, "engine");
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
