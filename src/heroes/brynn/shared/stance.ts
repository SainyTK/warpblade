import type { MoveDef } from "../../../types/moves";

const HELD = 60;
export const CRAWL = 0.22;

export const stanceMove = (frame: string, squash: readonly [number, number], steer = CRAWL): MoveDef => ({
  name: "Charge",
  button: "light",
  time: HELD,
  link: HELD,
  cancel: 0,
  steer,
  turns: false,
  always: true,
  frames: [{ at: 0, frame, squash }],
});
