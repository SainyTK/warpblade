import { CHEST_NOTICE, TECHNIQUE_RANKS } from "../constants/growth";
import type { Build, ChestReward, OpenedChest } from "../types/build";
import type { Rng } from "./rng";

export function rollChest(b: Build, rng: Rng): ChestReward {
  const open = Object.entries(b.techniques).filter(([, rank]) => rank < TECHNIQUE_RANKS);
  if (!open.length) {
    return { type: "rest" };
  }
  const [id, rank] = rng.pick(open);
  return { type: "technique", id, rank: rank + 1 };
}

export function chestNoticeUp(chest: OpenedChest | null, clock: number): chest is OpenedChest {
  if (!chest) {
    return false;
  }
  const life = CHEST_NOTICE.seconds + CHEST_NOTICE.perReward * (chest.rewards.length - 1);
  return clock >= chest.at && clock < chest.at + life;
}
