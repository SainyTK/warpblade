import { GROUND } from "../../../constants/stage";
import { addDevice } from "../../../game/devices";
import { game, lights } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { GRAVE_LIGHT } from "../colors";
import { createToll } from "./toll";

const REST_SECONDS = 14;
const SWING = { most: 0.95, pace: 8.5, settle: 0.9 } as const;
const BOX = { half: 10, tall: 38 } as const;
const PLACES = [
  { x: 237, y: 116 },
  { x: 334, y: GROUND },
  { x: 546, y: GROUND },
  { x: 643, y: 116 },
] as const;

const SETTLED = 30;

export const BELL_HEIGHT = 20;

export interface GraveBell {
  x: number;
  y: number;
  /** seconds until it can be struck again, 0 when it is ready */
  rest: number;
  /** seconds since it was last struck */
  since: number;
  face: number;
}

let bells: GraveBell[] = [];

export const bellsNow = (): readonly GraveBell[] => bells;

export const restShare = (bell: GraveBell): number => 1 - bell.rest / REST_SECONDS;

export const swingOf = (bell: GraveBell): number =>
  bell.face * SWING.most * Math.sin(bell.since * SWING.pace) * Math.exp(-bell.since * SWING.settle);

function ring(bell: GraveBell, face: number): void {
  Object.assign(bell, { rest: REST_SECONDS, since: 0, face });
  game.fx.push(createToll(bell.x, bell.y - BELL_HEIGHT));
  lights.add(bell.x, bell.y - BELL_HEIGHT, 80, GRAVE_LIGHT, 0.8, 0.5);
  sfx.gate();
  sfx.chime(0);
}

function hangBell(at: { x: number; y: number }): GraveBell {
  const bell: GraveBell = { ...at, rest: 0, since: SETTLED, face: 0 };
  addDevice({
    box: () => [bell.x - BOX.half, bell.y - BOX.tall, bell.x + BOX.half, bell.y],
    ready: () => bell.rest <= 0,
    struck: ({ face }) => ring(bell, face),
  });
  return bell;
}

export function resetBells(): void {
  bells = PLACES.map(hangBell);
}

export function updateBells(dt: number): void {
  for (const bell of bells) {
    bell.since += dt;
    if (bell.rest <= 0) {
      continue;
    }
    bell.rest = Math.max(0, bell.rest - dt);
    if (bell.rest === 0) {
      sfx.chime(1);
    }
  }
}
