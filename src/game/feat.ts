import { recordFeat } from "../store/achievements";
import type { Feat } from "../types/achievement";
import { coop } from "./coopHooks";
import { isTraining } from "./training";

export function feat(f: Feat): void {
  if (isTraining()) return;
  const room = coop();
  if (room) room.shareFeat(f);
  else recordFeat(f);
}
