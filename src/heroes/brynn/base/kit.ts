import { heavyBladeKit } from "../shared/heavyBlade";
import { BRYNN_SHARED } from "../shared/moves";
import { BASE_RELEASES, BASE_STANCES, BASE_SWINGS, BASE_TOOLS } from "./moves";

export const HEAVY_BLADE = heavyBladeKit({
  swings: ["swing1", "swing2"],
  stances: ["charge0", "charge1", "charge2", "charge3"],
  releases: ["rise", "sweep", "smash"],
  moves: { ...BASE_SWINGS, ...BRYNN_SHARED, ...BASE_STANCES, ...BASE_RELEASES, ...BASE_TOOLS },
  skill: "quake",
});
