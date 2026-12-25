import type { Bot } from "./types.ts";

const CLOSE = 26;

/** walks at the nearest foe and presses J */
export const mash: Bot = {
  name: "mash",
  think(_, pad, seen) {
    const near = seen[0];
    if (!near) {
      pad.walk(0);
      return;
    }
    pad.walk(near.gap > CLOSE ? Math.sign(near.foe.x - near.foe.x + (near.ahead ? 1 : -1)) : 0);
    pad.tap("light");
  },
};
