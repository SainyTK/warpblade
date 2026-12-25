import { heavyBladeKit } from "../shared/heavyBlade";
import { plungeSlabs, strikeSlabs } from "./blows";
import { EARTH_RELEASES, EARTH_STANCES, EARTH_SWINGS, EARTH_TOOLS } from "./moves";
import { freshSlabs } from "./slabs";

export const EARTHSHAKER = heavyBladeKit({
  swings: ["pound1", "pound2"],
  stances: ["brace0", "brace1", "brace2", "brace3"],
  releases: ["stomp", "rend", "fault"],
  moves: { ...EARTH_SWINGS, ...EARTH_STANCES, ...EARTH_RELEASES, ...EARTH_TOOLS },
  skill: "heave",
  own: freshSlabs,
  tick(run) {
    if (run) {
      strikeSlabs(run);
    }
  },
  plunged: plungeSlabs,
});
