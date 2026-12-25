import type { Bot } from "./types.ts";

export const idle: Bot = {
  name: "idle",
  think(_, pad) {
    pad.walk(0);
  },
};
