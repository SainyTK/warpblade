import type { EnemyDef } from "../../../constants/enemies";
import type { LanternFoe } from "./ids";

export const LANTERN_DEFS = {
  paperling: { rank: "minion", hp: 80, xp: 16, weight: 0, launchable: true, name: "Paperling" },
  wickmoth: { rank: "minion", hp: 44, xp: 11, weight: 0, launchable: true, name: "Wick Moth" },
  kasaimp: { rank: "minion", hp: 80, xp: 16, weight: 0.3, launchable: true, name: "Umbrella Imp" },
  chochin: { rank: "minion", hp: 44, xp: 11, weight: 0, launchable: true, name: "Grinning Lantern" },
  bellydrummer: { rank: "minion", hp: 100, xp: 18, weight: 0.6, launchable: true, name: "Belly Drummer" },
  foxdancer: { rank: "minion", hp: 80, xp: 16, weight: 0.35, launchable: true, name: "Fox Dancer" },
  maskvendor: { rank: "minion", hp: 60, xp: 14, weight: 0.3, launchable: true, name: "Mask Vendor" },
  stiltreveler: { rank: "minion", hp: 80, xp: 16, weight: 0.45, launchable: true, name: "Stilt Reveler" },
  koistreamer: { rank: "minion", hp: 44, xp: 11, weight: 0.3, launchable: true, name: "Koi Streamer" },
  lionparade: { rank: "minion", hp: 200, xp: 28, weight: 0.9, launchable: false, name: "Lion Parade" },
  drumoni: { rank: "minion", hp: 200, xp: 30, weight: 0.85, launchable: false, name: "Drum Oni" },
  ninetail: { rank: "boss", hp: 860, xp: 240, weight: 0.95, launchable: false, name: "Ninetail Matron" },
} satisfies Record<LanternFoe, EnemyDef>;
