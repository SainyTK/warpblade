import { loadGeneratedHeroPortrait } from "../../../../../generatedHeroArt";
import type { DrillProfile } from "../../../../../types/drill";
import { PRISM_MOTION, PRISM_STRIKES, PRISM_WARP } from "../../../constants/drill/prism";
import { PRISM_POSES } from "../../../constants/drill/prismPoses";
import { PRISM_TIERS } from "../../../constants/drill/prismTiers";
import { PRISM_JOB } from "../../../constants/prism";
import { PRISM_DRILL_CLIPS } from "./clips";
import { PRISM_DRILL_HOOKS } from "./hooks";

export function prismDrill(warpKnight: DrillProfile): DrillProfile {
  return {
    ...warpKnight,
    portrait: () => loadGeneratedHeroPortrait(`kael-${PRISM_JOB}`),
    strikes: PRISM_STRIKES,
    tiers: PRISM_TIERS,
    warpSlash: { ...warpKnight.warpSlash, R: 28, W: 13, hold: 0.08 },
    enhancedParry: 0.26,
    text: {
      ...warpKnight.text,
      attack:
        "Slash. Press again during the swing to chain up to three heavy ground slashes: the second lodges a prism shard and the third shatters every shard nearby.",
      guard:
        "Hold to block from the front; the heavy guard lets little through. Tap just before impact to parry and lodge a prism shard in the attacker. Press during a ground slash for an enhanced parry.",
    },
    modifiers: () => {
      const modifiers = warpKnight.modifiers();
      return {
        ...modifiers,
        warpDamage: modifiers.warpDamage * PRISM_WARP.damage,
        warpCooldown: modifiers.warpCooldown * PRISM_WARP.cooldown,
      };
    },
    motion: PRISM_MOTION,
    poses: PRISM_POSES,
    clips: PRISM_DRILL_CLIPS,
    hooks: PRISM_DRILL_HOOKS,
  };
}
