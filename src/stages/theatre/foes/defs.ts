import type { EnemyDef } from "../../../constants/enemies";
import type { TheatreFoe } from "./ids";

export const THEATRE_DEFS = {
  stringling: { rank: "minion", hp: 80, xp: 16, weight: 0, launchable: true, name: "Stringling" },
  paperbat: { rank: "minion", hp: 44, xp: 11, weight: 0, launchable: true, name: "Paper Bat" },
  harlequin: { rank: "minion", hp: 80, xp: 16, weight: 0.35, launchable: true, name: "Harlequin" },
  curtainghost: { rank: "minion", hp: 44, xp: 11, weight: 0.1, launchable: true, name: "Curtain Ghost" },
  tingrenadier: { rank: "minion", hp: 100, xp: 18, weight: 0.55, launchable: true, name: "Tin Grenadier" },
  jackbox: { rank: "minion", hp: 60, xp: 14, weight: 0.6, launchable: true, name: "Jack in the Box" },
  phantomviolinist: { rank: "minion", hp: 60, xp: 14, weight: 0.3, launchable: true, name: "Phantom Violinist" },
  strongman: { rank: "minion", hp: 200, xp: 28, weight: 0.85, launchable: false, name: "Strongman" },
  trapezetwin: { rank: "minion", hp: 44, xp: 11, weight: 0.2, launchable: true, name: "Trapeze Twin" },
  stagebeast: { rank: "minion", hp: 200, xp: 28, weight: 0.9, launchable: false, name: "Stage Beast" },
  maskedtenor: { rank: "minion", hp: 200, xp: 30, weight: 0.85, launchable: false, name: "Masked Tenor" },
  stringmaster: { rank: "boss", hp: 860, xp: 240, weight: 0.95, launchable: false, name: "The String Master" },
} satisfies Record<TheatreFoe, EnemyDef>;
