import { breakFoe, tech } from "../../../combat";
import type { Enemy } from "../../../types/enemy";
import { swordsOut, type ThrownSword } from "../shared/sword";

const WOUND = 1.25;
const TORN_BREAKS = 2;

export const buriedShare = (foe: Enemy): number =>
  tech("k_rift_bury") > 0 && swordsOut().some((sword) => sword.foe === foe) ? WOUND : 1;

export function tearOut({ foe }: Pick<ThrownSword, "foe">): void {
  if (foe && tech("k_rift_bury") > 1) {
    breakFoe(foe, TORN_BREAKS);
  }
}
