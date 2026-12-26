import { GROUND } from "../../../constants/stage";
import { addDevice } from "../../../game/devices";
import { game, lights } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { approach } from "../../../utils/math";
import { NOON } from "../colors";
import { createSunbeam, SUNBEAM_SECONDS } from "./sunbeam";

const REST_SECONDS = 17;
const TURN_PACE = 9;
const BOX = { half: 10, tall: 36 } as const;
const PLACES = [
  { x: 223, y: 118 },
  { x: 292, y: GROUND },
  { x: 588, y: GROUND },
  { x: 657, y: 118 },
] as const;

export const DISC_HEIGHT = 24;

export interface SunMirror {
  x: number;
  y: number;
  /** seconds until it can be struck again, 0 when it is ready */
  rest: number;
  /** which way it looks: -1 left, 0 up at the sun, 1 right */
  aim: number;
  toward: number;
}

let mirrors: SunMirror[] = [];

export const mirrorsNow = (): readonly SunMirror[] => mirrors;

export const restShare = (mirror: SunMirror): number => 1 - mirror.rest / REST_SECONDS;

function flash(mirror: SunMirror, face: number): void {
  mirror.rest = REST_SECONDS;
  mirror.toward = face;
  game.fx.push(createSunbeam(mirror.x, mirror.y - DISC_HEIGHT, face));
  lights.add(mirror.x, mirror.y - DISC_HEIGHT, 70, NOON, 0.8, 0.35);
  sfx.shatter(1.4);
  sfx.ultimate(1);
}

function standMirror(at: { x: number; y: number }): SunMirror {
  const mirror: SunMirror = { ...at, rest: 0, aim: 0, toward: 0 };
  addDevice({
    box: () => [mirror.x - BOX.half, mirror.y - BOX.tall, mirror.x + BOX.half, mirror.y],
    ready: () => mirror.rest <= 0,
    struck: ({ face }) => flash(mirror, face),
  });
  return mirror;
}

export function resetMirrors(): void {
  mirrors = PLACES.map(standMirror);
}

export function updateMirrors(dt: number): void {
  for (const mirror of mirrors) {
    if (mirror.rest > 0) {
      mirror.rest = Math.max(0, mirror.rest - dt);
      if (mirror.rest === 0) {
        sfx.chime(2);
      }
    }
    const lit = mirror.rest > REST_SECONDS - SUNBEAM_SECONDS;
    mirror.aim = approach(mirror.aim, lit ? mirror.toward : 0, dt * (lit ? TURN_PACE : 1));
  }
}
