import type { DrillProfile } from "../../../../../types/drill";
import { WARDEN_MOTION, WARDEN_STRIKES } from "../../../constants/drill/warden";
import { WARDEN_ATTACK_TEXT, WARDEN_GUARD_TEXT } from "../../../constants/wardenControls";
import { WARDEN_DRILL_HOOKS } from "./hooks";

/**
 * The Rose Warden on the drill engine: the Duelist's moves with a heavier step, a longer Briar Lunge that bursts thorns,
 * thorns from every blow she stops, and J out of a parry firing the lunge at once
 */
export function wardenDrill(duelist: DrillProfile): DrillProfile {
  return {
    ...duelist,
    strikes: WARDEN_STRIKES,
    text: { ...duelist.text, attack: WARDEN_ATTACK_TEXT, guard: WARDEN_GUARD_TEXT },
    motion: { ...duelist.motion, ...WARDEN_MOTION },
    hooks: WARDEN_DRILL_HOOKS,
    parryStrike: "third",
  };
}
