import { ascended } from "../../../combat";
import { heavyBladeKit } from "../shared/heavyBlade";
import { BRYNN_SHARED } from "../shared/moves";
import { beatDrum, drumShape, freshDrum } from "./drum";
import { EARTH_RELEASES, EARTH_STANCES, EARTH_SWINGS, EARTH_TOOLS } from "./moves";
import { plungeSlabs, strikeSlabs, tendSlabs } from "./slabPlay";
import { freshSlabs } from "./slabs";

export const EARTHSHAKER = heavyBladeKit({
  swings: ["pound1", "pound2"],
  stances: ["brace0", "brace1", "brace2", "brace3", "brace4"],
  releases: ["stomp", "rend", "fault", "cataclysm"],
  moves: { ...EARTH_SWINGS, ...BRYNN_SHARED, ...EARTH_STANCES, ...EARTH_RELEASES, ...EARTH_TOOLS },
  skill: "heave",
  own: () => ({ ...freshSlabs(), ...freshDrum() }),
  deep: () => ascended("br_es_magnitude"),
  released: beatDrum,
  shape: drumShape,
  tick(run) {
    if (run) {
      strikeSlabs(run);
    }
    tendSlabs();
  },
  plunged: plungeSlabs,
});
