import type { Bot } from "./types.ts";

export const flee: Bot = {
  name: "flee",
  think(game, pad, seen) {
    const near = seen.reduce((best, s) => (s.gap < best.gap ? s : best), seen[0]);
    if (!near) {
      pad.walk(0);
      return;
    }
    const face = game.state.hero.face;
    pad.walk(near.ahead ? -face : face);
    if (near.gap < 30) {
      pad.tap("jump");
    }
  },
};
