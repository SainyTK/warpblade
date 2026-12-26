import type { EnemyDef } from "../../../constants/enemies";
import type { OrchardFoe } from "./ids";

export const ORCHARD_DEFS = {
  rattlepup: { rank: "minion", hp: 80, xp: 16, weight: 0, launchable: true, name: "Rattle Pup" },
  skullbat: { rank: "minion", hp: 44, xp: 11, weight: 0, launchable: true, name: "Skull Bat" },
  bonereaper: { rank: "minion", hp: 80, xp: 16, weight: 0.4, launchable: true, name: "Bone Reaper" },
  ribcrow: { rank: "minion", hp: 44, xp: 11, weight: 0.1, launchable: true, name: "Rib Crow" },
  coffinback: { rank: "minion", hp: 100, xp: 18, weight: 0.65, launchable: true, name: "Coffin Back" },
  marrowmage: { rank: "minion", hp: 60, xp: 14, weight: 0.25, launchable: true, name: "Marrow Mage" },
  graverider: { rank: "minion", hp: 80, xp: 16, weight: 0.6, launchable: true, name: "Grave Rider" },
  bonegardener: { rank: "minion", hp: 60, xp: 14, weight: 0.35, launchable: true, name: "Bone Gardener" },
  titanhand: { rank: "minion", hp: 200, xp: 28, weight: 0.85, launchable: false, name: "Titan Hand" },
  charnelgiant: { rank: "minion", hp: 200, xp: 28, weight: 0.95, launchable: false, name: "Charnel Giant" },
  ossuaryhound: { rank: "minion", hp: 200, xp: 30, weight: 0.85, launchable: false, name: "Ossuary Hound" },
  marrowking: { rank: "boss", hp: 860, xp: 240, weight: 0.95, launchable: false, name: "The Marrow King" },
} satisfies Record<OrchardFoe, EnemyDef>;
