import { GROUND } from "../../../constants/stage";
import { inStageView } from "../../../game/adventure";
import { sfx } from "../../../services/audio";
import type { Box } from "../../../types/world";

const WIND_SECONDS = 11;
const HOUR_SECONDS = 6;
const RING_SECONDS = 0.7;
const HEARD = 60;

export const DIAL = { up: 59, radius: 12 } as const;
const HALF = 11;

export interface Clock {
  x: number;
  wound: number;
  hour: number;
  ringing: number;
}

export const freshClock = (x: number, wound: number): Clock => ({ x, wound, hour: 0, ringing: 0 });

export const clockReady = (clock: Clock): boolean => clock.hour > 0;

export const hourLeft = (clock: Clock): number => clock.hour / HOUR_SECONDS;

export const ringShare = (clock: Clock): number => clock.ringing / RING_SECONDS;

export const clockBox = ({ x }: Clock): Box => [x - HALF, GROUND - DIAL.up - DIAL.radius, x + HALF, GROUND - 2];

function restart(clock: Clock): void {
  clock.hour = 0;
  clock.wound = 0;
}

export function ring(clock: Clock): void {
  restart(clock);
  clock.ringing = RING_SECONDS;
}

export function wind(clock: Clock, dt: number): void {
  clock.ringing = Math.max(0, clock.ringing - dt);
  if (clockReady(clock)) {
    clock.hour -= dt;
    if (!clockReady(clock)) {
      restart(clock);
    }
    return;
  }
  clock.wound += dt / WIND_SECONDS;
  if (clock.wound < 1) {
    return;
  }
  clock.hour = HOUR_SECONDS;
  if (inStageView(clock.x, HEARD)) {
    sfx.chime(2);
  }
}
