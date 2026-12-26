import type { EnemyDef } from "../../../constants/enemies";
import type { HiveFoe } from "./ids";

export const HIVE_DEFS = {
  combgrub: { rank: "minion", hp: 80, xp: 16, weight: 0, launchable: true, name: "Comb Grub" },
  workerbee: { rank: "minion", hp: 44, xp: 11, weight: 0, launchable: true, name: "Worker Bee" },
  stingersoldier: { rank: "minion", hp: 80, xp: 16, weight: 0.4, launchable: true, name: "Stinger Soldier" },
  dronebomber: { rank: "minion", hp: 44, xp: 11, weight: 0.15, launchable: true, name: "Drone Bomber" },
  waxguard: { rank: "minion", hp: 100, xp: 18, weight: 0.65, launchable: true, name: "Wax Guard" },
  honeyslinger: { rank: "minion", hp: 60, xp: 14, weight: 0.35, launchable: true, name: "Honey Slinger" },
  mantisduelist: { rank: "minion", hp: 80, xp: 16, weight: 0.4, launchable: true, name: "Mantis Duelist" },
  pollenpriest: { rank: "minion", hp: 60, xp: 14, weight: 0.2, launchable: true, name: "Pollen Priest" },
  hornetlancer: { rank: "minion", hp: 44, xp: 11, weight: 0.3, launchable: true, name: "Hornet Lancer" },
  beetlejugger: { rank: "minion", hp: 200, xp: 28, weight: 0.95, launchable: false, name: "Beetle Juggernaut" },
  royalguard: { rank: "minion", hp: 200, xp: 30, weight: 0.85, launchable: false, name: "Royal Guard" },
  hivemother: { rank: "boss", hp: 860, xp: 240, weight: 0.95, launchable: false, name: "The Hive Mother" },
} satisfies Record<HiveFoe, EnemyDef>;
