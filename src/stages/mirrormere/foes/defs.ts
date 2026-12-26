import type { EnemyDef } from "../../../constants/enemies";
import type { MirrormereFoe } from "./ids";

export const MIRRORMERE_DEFS = {
  dropling: { rank: "minion", hp: 80, xp: 16, weight: 0, launchable: true, name: "Dropling" },
  glassbutterfly: { rank: "minion", hp: 44, xp: 11, weight: 0, launchable: true, name: "Glass Butterfly" },
  rippleblade: { rank: "minion", hp: 80, xp: 16, weight: 0.4, launchable: true, name: "Ripple Blade" },
  heronshade: { rank: "minion", hp: 44, xp: 11, weight: 0.1, launchable: true, name: "Heron Shade" },
  mirrorbearer: { rank: "minion", hp: 100, xp: 18, weight: 0.6, launchable: true, name: "Mirror Bearer" },
  lotuswitch: { rank: "minion", hp: 60, xp: 14, weight: 0.25, launchable: true, name: "Lotus Witch" },
  swanlancer: { rank: "minion", hp: 80, xp: 16, weight: 0.55, launchable: true, name: "Swan Lancer" },
  vainprince: { rank: "minion", hp: 80, xp: 16, weight: 0.45, launchable: true, name: "Vain Prince" },
  prismdragonfly: { rank: "minion", hp: 44, xp: 11, weight: 0.2, launchable: true, name: "Prism Dragonfly" },
  lakegiant: { rank: "minion", hp: 200, xp: 28, weight: 0.95, launchable: false, name: "Lake Giant" },
  glasstwin: { rank: "minion", hp: 200, xp: 30, weight: 0.85, launchable: false, name: "Glass Twin" },
  mirrorqueen: { rank: "boss", hp: 860, xp: 240, weight: 0.95, launchable: false, name: "The Mirror Queen" },
} satisfies Record<MirrormereFoe, EnemyDef>;
