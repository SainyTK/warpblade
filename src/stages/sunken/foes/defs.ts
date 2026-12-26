import type { EnemyDef } from "../../../constants/enemies";
import type { SunkenFoe } from "./ids";

export const SUNKEN_DEFS = {
  bellshrimp: { rank: "minion", hp: 80, xp: 16, weight: 0, launchable: true, name: "Bell Shrimp" },
  lanternfry: { rank: "minion", hp: 44, xp: 11, weight: 0, launchable: true, name: "Lantern Fry" },
  reefcutter: { rank: "minion", hp: 80, xp: 16, weight: 0.45, launchable: true, name: "Reef Cutter" },
  choirjelly: { rank: "minion", hp: 44, xp: 11, weight: 0, launchable: true, name: "Choir Jelly" },
  pearlguard: { rank: "minion", hp: 100, xp: 18, weight: 0.55, launchable: true, name: "Pearl Guard" },
  inkmonk: { rank: "minion", hp: 60, xp: 14, weight: 0.3, launchable: true, name: "Ink Monk" },
  spineroller: { rank: "minion", hp: 80, xp: 16, weight: 0.5, launchable: true, name: "Spine Roller" },
  tidesinger: { rank: "minion", hp: 60, xp: 14, weight: 0.2, launchable: true, name: "Tide Singer" },
  eellancer: { rank: "minion", hp: 80, xp: 16, weight: 0.6, launchable: true, name: "Eel Lancer" },
  anchorhulk: { rank: "minion", hp: 200, xp: 28, weight: 0.9, launchable: false, name: "Anchor Hulk" },
  tidewarden: { rank: "minion", hp: 200, xp: 30, weight: 0.85, launchable: false, name: "Tide Warden" },
  drownedqueen: { rank: "boss", hp: 860, xp: 240, weight: 0.95, launchable: false, name: "The Drowned Queen" },
} satisfies Record<SunkenFoe, EnemyDef>;
