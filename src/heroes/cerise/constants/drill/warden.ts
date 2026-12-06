import type { DrillMotion, DrillStrike, DrillStrikeId } from "../../../../types/drill";
import { CERISE_STRIKES } from "./strikes";

/** the Warden is heavier in the long coat: a slower run, a shorter dash and a lower jump than the Duelist's */
export const WARDEN_MOTION: Partial<DrillMotion> = { run: 110, dash: 268, dashRecovery: 0.21, rise: 330 };

/** the Briar Lunge reaches further than the Duelist's lunge; the rest of the string is hers */
export const WARDEN_STRIKES: Readonly<Record<DrillStrikeId, DrillStrike>> = {
  ...CERISE_STRIKES,
  third: { ...CERISE_STRIKES.third, reach: 52 },
};
