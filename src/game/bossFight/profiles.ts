import { FAR_FIGHTS } from "../../stages/farFights";
import { ingotVolley } from "../../stages/foundry/foes/cindersmith/behavior";
import type { BossProfile } from "../../types/bossFight";
import type { EnemyType } from "../../types/enemy";
import { spit } from "../enemies/abyss/maw";
import { bossScript } from "./scripts";

type ProfileTable = Partial<Record<EnemyType, BossProfile>>;

const buildTable = (): ProfileTable => ({
  oakheart: {
    epithet: "Old Root of the Sunlit Ruins",
    power: 1.2,
    hp: 1.3,
    light: 0xffc861,
    adds: ["thornback", "moth"],
  },
  boghulk: {
    epithet: "The Drowned Brute",
    power: 1.2,
    hp: 1.15,
    light: 0x7fd0ff,
    adds: ["mire", "mire"],
  },
  cindersmith: {
    epithet: "Master of the Black Forge",
    power: 1.15,
    hp: 0.9,
    light: 0xff8a2a,
    adds: [],
    combo: { states: ["charge"], chance: 0.55, cast: ingotVolley },
  },
  rimeclaw: {
    epithet: "Fang of the Frozen Deep",
    power: 1.15,
    light: 0x8fd3f2,
    adds: ["shardling", "shardling"],
  },
  tempestroc: {
    epithet: "Lord of the Thunderhead",
    power: 1.15,
    light: 0xffe066,
    adds: ["sparkjelly", "sparkjelly"],
  },
  pagewyrm: {
    epithet: "Devourer of Lost Pages",
    power: 1.15,
    light: 0x7ab0ff,
    adds: ["inkling", "inkling"],
  },
  shepherd: {
    epithet: "Keeper of the Gloam Flock",
    power: 1.15,
    hp: 0.8,
    light: 0xc8d4ff,
    adds: [],
  },
  warden: {
    epithet: "Jailer of the Veil",
    power: 1.15,
    light: 0xb673e8,
    adds: [],
  },
  sporeheart: {
    epithet: "The Rot Below the Roots",
    power: 1.15,
    hp: 0.6,
    light: 0x9fe05a,
    adds: [],
  },
  maw: {
    epithet: "Hunger at the Gate",
    power: 1.15,
    light: 0x9a6cff,
    adds: ["stalker", "eye"],
    combo: { states: ["wind"], chance: 0.55, cast: (e) => spit(e, true) },
  },
  sovereign: {
    epithet: "Crown of the Abyss",
    power: 1.1,
    hp: 1.4,
    light: 0xd060ff,
    adds: ["eye", "eye"],
  },
});

let table: ProfileTable | null = null;

export function bossProfile(type: EnemyType): BossProfile | null {
  const far = FAR_FIGHTS.find((fights) => fights.boss.type === type);
  if (far) return far.boss.profile;
  table ??= buildTable();
  const profile = table[type];
  return profile ? { ...profile, script: bossScript(type) } : null;
}
