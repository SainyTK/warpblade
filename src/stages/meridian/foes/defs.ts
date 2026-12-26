import type { EnemyDef } from "../../../constants/enemies";
import type { MeridianFoe } from "./ids";

export const MERIDIAN_DEFS = {
  coglet: { rank: "minion", hp: 80, xp: 16, weight: 0, launchable: true, name: "Coglet" },
  tickfly: { rank: "minion", hp: 44, xp: 11, weight: 0, launchable: true, name: "Tick Fly" },
  windupsoldier: { rank: "minion", hp: 80, xp: 16, weight: 0.45, launchable: true, name: "Windup Soldier" },
  brassowl: { rank: "minion", hp: 44, xp: 11, weight: 0.1, launchable: true, name: "Brass Owl" },
  springjack: { rank: "minion", hp: 80, xp: 16, weight: 0.35, launchable: true, name: "Spring Jack" },
  boilerguard: { rank: "minion", hp: 100, xp: 18, weight: 0.7, launchable: true, name: "Boiler Guard" },
  arcdynamo: { rank: "minion", hp: 60, xp: 14, weight: 0.5, launchable: true, name: "Arc Dynamo" },
  pendulumknight: { rank: "minion", hp: 80, xp: 16, weight: 0.6, launchable: true, name: "Pendulum Knight" },
  gyrosaw: { rank: "minion", hp: 44, xp: 11, weight: 0.3, launchable: true, name: "Gyro Saw" },
  steamtitan: { rank: "minion", hp: 200, xp: 28, weight: 0.95, launchable: false, name: "Steam Titan" },
  clockduelist: { rank: "minion", hp: 200, xp: 30, weight: 0.85, launchable: false, name: "Clockwork Duelist" },
  grandautomaton: { rank: "boss", hp: 860, xp: 240, weight: 0.95, launchable: false, name: "The Grand Automaton" },
} satisfies Record<MeridianFoe, EnemyDef>;
