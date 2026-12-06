import { COST } from "../../../constants/combat";
import type { HeroControls } from "../../../types/character";
import { CERISE_CONTROLS } from "./controls";

const { attack, guard } = CERISE_CONTROLS.touch;

export const WARDEN_ATTACK_TEXT =
  "Thrust with the rapier. Press again to chain up to three; the last, the Briar Lunge, bursts every thorn in the foes it strikes.";

export const WARDEN_GUARD_TEXT =
  "Hold to block from the front: a blocked blow plants a thorn in the attacker. Tap just before impact to parry and plant two. Press J during the parry for a Bloom Riposte, or K during a ground slash for an enhanced parry.";

/** how the Controls screen and the touch controller describe the Rose Warden, over Cerise's own lines */
export const WARDEN_CONTROLS: HeroControls = {
  actions: { attack: WARDEN_ATTACK_TEXT, guard: WARDEN_GUARD_TEXT },
  touch: {
    attack: {
      label: attack?.label ?? "Attack",
      accent: attack?.accent ?? null,
      hint: `Tap: ${WARDEN_ATTACK_TEXT} Hold: throw the rapier and warp to it (${COST.warp} MP)`,
    },
    guard: {
      label: guard?.label ?? "Guard",
      accent: guard?.accent ?? null,
      hint: WARDEN_GUARD_TEXT,
    },
  },
};
