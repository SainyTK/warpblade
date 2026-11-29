import { CHEST, CHEST_NOTICE, MASTERY, SKILL_MAX_LEVEL } from "../constants/growth";
import type { Build, ChestReward, OpenedChest } from "../types/build";
import type { ArtId } from "../types/campaign";
import type { CharacterDef } from "../types/character";
import type { Rng } from "./rng";
import { nextRankLevel, readyEvolutions } from "./skills";

const ART_MAX_LEVEL = 5;

/** how many upgrades a chest gives: 1, 3 with chance `three x luck`, 5 with chance `five x luck` */
function upgradeCount(luck: number, rng: Rng, least: number): number {
  if (rng.chance(CHEST.five * luck)) return 5;
  return Math.max(least, rng.chance(CHEST.three * luck) ? 3 : 1);
}

/**
 * What a chest gives: from `CHEST.evolveFromWave` it evolves a ready skill; otherwise it raises random held skills by a
 * rank, Mastery on skills at their top rank and Rift Arts, one at a time, and heals fully when nothing can be raised.
 */
export function rollChest(c: CharacterDef, b: Build, wave: number, luck: number, rng: Rng, least = 1): ChestReward[] {
  const ready = readyEvolutions(c, b);
  if (wave >= CHEST.evolveFromWave && ready.length) return [{ type: "evolve", id: rng.pick(ready) }];
  const skills: Record<string, number> = { ...b.skills };
  const arts: Partial<Record<ArtId, number>> = { ...b.arts };
  const mastery: Record<string, number> = { ...b.mastery };
  const rewards: ChestReward[] = [];
  for (let n = upgradeCount(luck, rng, least); n > 0; n--) {
    const open: ChestReward[] = [
      ...Object.entries(skills)
        .filter(([id, level]) => level < SKILL_MAX_LEVEL && !b.evolved.includes(id))
        .map(([id, level]): ChestReward => ({ type: "skill", id, level: nextRankLevel(level) })),
      ...Object.entries(skills)
        .filter(([id, level]) => level >= SKILL_MAX_LEVEL && (mastery[id] ?? 0) < MASTERY.levels)
        .map(([id]): ChestReward => ({ type: "mastery", id, level: (mastery[id] ?? 0) + 1 })),
      ...(Object.entries(arts) as [ArtId, number][])
        .filter(([, level]) => level < ART_MAX_LEVEL)
        .map(([id, level]): ChestReward => ({ type: "art", id, level: level + 1 })),
    ];
    if (!open.length) break;
    const up = rng.pick(open);
    if (up.type === "skill") skills[up.id] = up.level;
    else if (up.type === "art") arts[up.id] = up.level;
    else if (up.type === "mastery") mastery[up.id] = up.level;
    rewards.push(up);
  }
  return rewards.length ? rewards : [{ type: "heal" }];
}

export function chestNoticeUp(chest: OpenedChest | null, clock: number): chest is OpenedChest {
  if (!chest) return false;
  const life = CHEST_NOTICE.seconds + CHEST_NOTICE.perReward * (chest.rewards.length - 1);
  return clock >= chest.at && clock < chest.at + life;
}
