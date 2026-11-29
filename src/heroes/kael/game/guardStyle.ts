import { usesDrill } from "../../../drill";
import { warpSlash } from "../../../game/hero/warp";
import { meleeHit } from "../../../game/meleeHit";
import { hero } from "../../../game/state";
import { boxAhead, newSwing, struckThisSwing } from "../../../game/world";
import type { Enemy } from "../../../types/enemy";
import type { GuardStyle } from "../../../types/moveset";
import { RIPOSTE } from "../constants/guard";
import { aegisBlockCost, aegisBlocked, aegisChip, aegisParried } from "./aegis";
import { openCounter } from "./counter";
import { jobDefense } from "./prism/defense";
import { lodgeShard } from "./prism/shards";
import { holdRiposte } from "./riposte";

/** Kael's sword guard: a light block that Crystal Aegis hardens, and a parry that cuts straight back, primes his next
 *  blows and opens a counter: J tapped in the next moment blinks him to the attacker's back. As the Prism Knight the
 *  riposte lodges a shard in the attacker */
export const KAEL_GUARD: GuardStyle = {
  get chip() {
    return aegisChip() * jobDefense().chip;
  },
  get blockCost() {
    return aegisBlockCost() * jobDefense().cost;
  },
  blocked(_fromX: number, foe: Enemy | null) {
    aegisBlocked(foe);
  },
  parried(_fromX: number, foe: Enemy | null) {
    const drill = usesDrill();
    if (drill) {
      lodgeShard(foe);
    } else {
      newSwing();
      warpSlash();
      meleeHit([boxAhead(-4, -40, 30, 2)], { power: RIPOSTE.power, kx: 140, ky: -60, big: true, sureCrit: true });
      if (foe && struckThisSwing(foe)) lodgeShard(foe);
      hero.keenNext = true;
    }
    holdRiposte(RIPOSTE.time, RIPOSTE.blows);
    aegisParried(foe);
    if (!drill) {
      openCounter(foe);
    }
  },
};
