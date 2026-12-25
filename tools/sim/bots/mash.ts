import type { Bot } from "./types.ts";

const CLOSE = 26;

export const mash: Bot = {
  name: "mash",
  think(game, pad, seen) {
    const near = seen[0];
    if (!near) {
      pad.walk(0);
      return;
    }
    const face = game.state.hero.face;
    pad.walk(near.gap > CLOSE ? (near.ahead ? face : -face) : 0);
    pad.tap("light");
  },
};
