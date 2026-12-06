import { usesDrill } from "../../../drill";
import { skillValues } from "../../../game/skills/query";
import type { Enemy } from "../../../types/enemy";
import type { GuardStyle } from "../../../types/moveset";
import { CERISE_BLOCK } from "../constants/guard";
import { POINTS } from "../constants/points";
import { THORNS, WARDEN_BLOCK } from "../constants/warden";
import { gainPoints } from "./points";
import { openRiposte } from "./riposte";
import { isWarden } from "./warden/job";
import { lodgeThorns } from "./warden/thorns";

const block = () => (isWarden() ? WARDEN_BLOCK : CERISE_BLOCK);

/**
 * Cerise's guard: a thin block that lets nearly half a blow through at a high stamina price, and the best parry in the
 * roster: a riposte at once and a Point, then a chain of ripostes for as long as J keeps the beat. Grace firms the
 * block, and with Endless Riposte a block starts the chain too. As the Rose Warden the block is firmer and cheaper, and
 * every blow she blocks or parries plants thorns in the attacker.
 */
export const CERISE_GUARD: GuardStyle = {
  get chip() {
    return block().chip - (usesDrill() ? 0 : (skillValues("ce_grace").chip ?? 0));
  },
  get blockCost() {
    return block().cost - (usesDrill() ? 0 : (skillValues("ce_grace").cost ?? 0));
  },
  blocked(_fromX: number, foe: Enemy | null) {
    if (usesDrill()) {
      lodgeThorns(foe, THORNS.block);
      return;
    }
    if (skillValues("ce_riposte").fromBlock) openRiposte();
  },
  parried(_fromX: number, foe: Enemy | null) {
    if (usesDrill()) {
      lodgeThorns(foe, THORNS.parry);
      return;
    }
    gainPoints(skillValues("ce_riposte").parryPoints ?? POINTS.parry);
    openRiposte();
  },
};
