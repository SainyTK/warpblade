import type { UnlockDef } from "../../types/unlock";
import { HERO_UNLOCKS } from "./heroes";
import { ITEM_UNLOCKS } from "./items";
import { STAGE_UNLOCKS } from "./stages";

export { heroUnlockId } from "./heroes";
export { itemUnlockId } from "./items";
export { HYPER_PRICE, hyperRewardId, hyperUnlockId, stageOpeners, stageUnlockId } from "./stages";

export const UNLOCKS: readonly UnlockDef[] = [...STAGE_UNLOCKS, ...HERO_UNLOCKS, ...ITEM_UNLOCKS];
