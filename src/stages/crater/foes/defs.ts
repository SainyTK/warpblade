import type { EnemyDef } from "../../../constants/enemies";
import type { CraterFoe } from "./ids";

export const CRATER_DEFS = {
  starblob: { rank: "minion", hp: 80, xp: 16, weight: 0, launchable: true, name: "Star Blob" },
  meteormite: { rank: "minion", hp: 44, xp: 11, weight: 0, launchable: true, name: "Meteor Mite" },
  crystalcrab: { rank: "minion", hp: 80, xp: 16, weight: 0.5, launchable: true, name: "Crystal Crab" },
  cometwisp: { rank: "minion", hp: 44, xp: 11, weight: 0.1, launchable: true, name: "Comet Wisp" },
  gravitymonk: { rank: "minion", hp: 60, xp: 14, weight: 0.3, launchable: true, name: "Gravity Monk" },
  moonhopper: { rank: "minion", hp: 80, xp: 16, weight: 0.4, launchable: true, name: "Moon Hopper" },
  nebulasquid: { rank: "minion", hp: 44, xp: 11, weight: 0.3, launchable: true, name: "Nebula Squid" },
  starreader: { rank: "minion", hp: 60, xp: 14, weight: 0.3, launchable: true, name: "Star Reader" },
  orbitsentinel: { rank: "minion", hp: 100, xp: 18, weight: 0.65, launchable: true, name: "Orbit Sentinel" },
  meteorgolem: { rank: "minion", hp: 200, xp: 28, weight: 0.95, launchable: false, name: "Meteor Golem" },
  cometknight: { rank: "minion", hp: 200, xp: 30, weight: 0.85, launchable: false, name: "Comet Knight" },
  stareater: { rank: "boss", hp: 860, xp: 240, weight: 0.95, launchable: false, name: "The Star Eater" },
} satisfies Record<CraterFoe, EnemyDef>;
