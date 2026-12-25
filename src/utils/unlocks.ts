import { ARMORY_ITEMS } from "../constants/armory";
import { CHARACTERS } from "../heroes/roster";
import { STAGES } from "../stages";
import type { GoalSource } from "../types/achievement";
import type { PickToolKey } from "../types/build";
import type { Discovery, GoalStep, UnlockDef, UnlockReward } from "../types/unlock";
import { goalProgress } from "./achievements";

const TOOL_NAMES: Readonly<Record<PickToolKey, string>> = { rerolls: "Reroll", skips: "Skip", banishes: "Banish" };

export function rewardName(reward: UnlockReward): string {
  switch (reward.kind) {
    case "stage":
    case "hyper":
      return STAGES[reward.stage].name;
    case "pickTool":
      return `${TOOL_NAMES[reward.tool]} +${reward.amount}`;
    case "hero":
      return CHARACTERS.find((c) => c.id === reward.hero)?.name ?? reward.hero;
    case "item":
      return ARMORY_ITEMS.find((i) => i.id === reward.item)?.name ?? reward.item;
  }
}

export const discoveryName = (d: Discovery): string => rewardName(d.unlock.reward);

interface DiscoveryLabel {
  toast: string;
  list: string;
}

const REWARD_LABEL: Readonly<Record<UnlockReward["kind"], DiscoveryLabel>> = {
  stage: { toast: "Stage open", list: "Stage open" },
  hyper: { toast: "Hyper open", list: "Hyper open" },
  pickTool: { toast: "Every run starts with", list: "Every run" },
  hero: { toast: "New hero", list: "Hero" },
  item: { toast: "New in the Armory", list: "Armory" },
};

const SALE_LABEL: Readonly<Record<UnlockReward["kind"], DiscoveryLabel>> = {
  ...REWARD_LABEL,
  hyper: { toast: "Hyper for sale", list: "Hyper for sale" },
  hero: { toast: "Hero for sale", list: "Hero for sale" },
};

export const discoveryLabel = (d: Discovery): DiscoveryLabel =>
  (d.forSale ? SALE_LABEL : REWARD_LABEL)[d.unlock.reward.kind];

export const rewardKindLabel = (reward: UnlockReward): string => REWARD_LABEL[reward.kind].list;

export function closestSteps(
  open: readonly UnlockDef[],
  src: GoalSource,
  haveAtStart: ReadonlyMap<string, number>,
  count: number,
): GoalStep[] {
  const steps = open.map((unlock): GoalStep => {
    const { have, need } = goalProgress(unlock, src);
    return { unlock, have, need, gained: Math.max(0, have - (haveAtStart.get(unlock.id) ?? have)) };
  });
  const share = (s: GoalStep): number => s.have / s.need;
  return steps
    .filter((s) => s.have < s.need)
    .sort((a, b) => Number(b.gained > 0) - Number(a.gained > 0) || share(b) - share(a))
    .slice(0, count);
}
