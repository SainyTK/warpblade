import type { JobDef } from "../../../types/job";
import { WARDEN_SKIN } from "../look/warden";
import { repaintWardenAtlas } from "../look/warden/atlas";
import { WARDEN_JOB } from "./warden";
import { WARDEN_CONTROLS } from "./wardenControls";

/** Cerise's own job, as the hero screen's job row names it */
export const CERISE_BASE_JOB = "Duelist";

/** the jobs Cerise can grow into: the Rose Warden, opened by clearing the Sunlit Ruins with her (docs/heroes/cerise.md) */
export const CERISE_JOBS: readonly JobDef[] = [
  {
    id: WARDEN_JOB,
    name: "Rose Warden",
    title: "The rose warden",
    blurb:
      "The duelist who stopped stepping back. Every blow she turns aside leaves a thorn in the one who threw it, and her lunge makes them bloom.",
    accent: "#d8405f",
    skin: WARDEN_SKIN,
    repaint: repaintWardenAtlas,
    controls: WARDEN_CONTROLS,
    unlock: {
      id: "job-cerise-warden",
      goal: { kind: "hero", stat: "cerise.stage.prologue", need: 1 },
      hint: "Clear the Sunlit Ruins with Cerise.",
    },
    icon: "cerise_warden",
  },
];
