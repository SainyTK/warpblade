import type { EnemyDef } from "../../../constants/enemies";
import type { FirstriftFoe } from "./ids";

export const FIRSTRIFT_DEFS = {
  oathshard: { rank: "minion", hp: 80, xp: 16, weight: 0, launchable: true, name: "Oath Shard" },
  swordwisp: { rank: "minion", hp: 44, xp: 11, weight: 0, launchable: true, name: "Sword Wisp" },
  fallenknight: { rank: "minion", hp: 80, xp: 16, weight: 0.5, launchable: true, name: "Fallen Knight" },
  riftraven: { rank: "minion", hp: 44, xp: 11, weight: 0.1, launchable: true, name: "Rift Raven" },
  warparcher: { rank: "minion", hp: 60, xp: 14, weight: 0.35, launchable: true, name: "Warp Archer" },
  crystalwidow: { rank: "minion", hp: 80, xp: 16, weight: 0.5, launchable: true, name: "Crystal Widow" },
  bannerbearer: { rank: "minion", hp: 100, xp: 18, weight: 0.55, launchable: true, name: "Banner Bearer" },
  warpdancer: { rank: "minion", hp: 80, xp: 16, weight: 0.35, launchable: true, name: "Warp Dancer" },
  crystaldrake: { rank: "minion", hp: 44, xp: 11, weight: 0.5, launchable: true, name: "Crystal Drake" },
  oathgolem: { rank: "minion", hp: 200, xp: 28, weight: 0.95, launchable: false, name: "Oath Golem" },
  oathlessshade: { rank: "minion", hp: 200, xp: 30, weight: 0.85, launchable: false, name: "Oathless Shade" },
  firstknight: { rank: "boss", hp: 860, xp: 240, weight: 0.95, launchable: false, name: "The First Knight" },
} satisfies Record<FirstriftFoe, EnemyDef>;
