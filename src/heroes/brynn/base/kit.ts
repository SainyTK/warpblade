import { heavyBladeKit } from "../shared/heavyBlade";
import { BASE_RELEASES, BASE_STANCES, BASE_SWINGS, BASE_TOOLS } from "./moves";

export const HEAVY_BLADE = heavyBladeKit({
  swings: ["swing1", "swing2"],
  stances: ["charge0", "charge1", "charge2", "charge3"],
  releases: ["rise", "sweep", "smash"],
  moves: { ...BASE_SWINGS, ...BASE_STANCES, ...BASE_RELEASES, ...BASE_TOOLS },
  skill: "quake",
});
