import type { MoveDef } from "../../../types/moves";

const HELD = 60;
const CRAWL = 0.22;

/** a held charge: any other button may cut it, and she crawls and turns with the held direction */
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
