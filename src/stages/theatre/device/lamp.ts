import { GROUND } from "../../../constants/stage";
import { clampStageX } from "../../../game/adventure";
import type { Vantage } from "../../../game/vantages";
import { sfx } from "../../../services/audio";
import type { Box, Point } from "../../../types/world";
import { clamp, ease, lerp } from "../../../utils/math";

const BURN_SECONDS = 9;
const COOL_SECONDS = 8;
const SWING_SECONDS = 0.45;
const THROW = 92;
const EDGE = 60;
const HALF = 9;
const TALL = 50;

export const HEAD_UP = 44;
export const POOL_HALF = 38;
export const LIGHT_POWER = 1.4;

export interface Lamp {
  x: number;
  from: number;
  to: number;
  swung: number;
  burning: number;
  cooling: number;
  vantage: Vantage;
}

export const lampReady = (lamp: Lamp): boolean => lamp.burning <= 0 && lamp.cooling <= 0;

export const lampLit = (lamp: Lamp): boolean => lamp.burning > 0;

export const burnShare = (lamp: Lamp): number => clamp(lamp.burning / BURN_SECONDS);

export const coolShare = (lamp: Lamp): number => clamp(lamp.cooling / COOL_SECONDS);

export const headOf = (lamp: Lamp): Point => ({ x: lamp.x, y: GROUND - HEAD_UP });

export const poolX = (lamp: Lamp): number => lerp(lamp.from, lamp.to, ease.outCubic(clamp(lamp.swung / SWING_SECONDS)));

export const lampBox = ({ x }: Lamp): Box => [x - HALF, GROUND - TALL, x + HALF, GROUND - 1];

export function freshLamp(x: number): Lamp {
  const lamp: Lamp = {
    x,
    from: x,
    to: x,
    swung: SWING_SECONDS,
    burning: 0,
    cooling: 0,
    vantage: {
      power: LIGHT_POWER,
      covers: (heroX) => lampLit(lamp) && Math.abs(heroX - poolX(lamp)) <= POOL_HALF,
    },
  };
  return lamp;
}

export function swing(lamp: Lamp, face: number): void {
  lamp.from = lamp.x;
  lamp.to = clampStageX(lamp.x + face * THROW, EDGE);
  lamp.swung = 0;
  lamp.burning = BURN_SECONDS;
  sfx.cast();
  sfx.chime(1);
}

export function burn(lamp: Lamp, dt: number): void {
  lamp.swung += dt;
  if (lampLit(lamp)) {
    lamp.burning -= dt;
    if (!lampLit(lamp)) {
      lamp.cooling = COOL_SECONDS;
    }
    return;
  }
  lamp.cooling = Math.max(0, lamp.cooling - dt);
}
