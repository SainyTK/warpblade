import { MINI_SIGNATURE } from "../../constants/miniBoss";
import type { BossProfile, BossSignature } from "../../types/bossFight";
import type { MiniBossDef } from "../../types/campaign";
import { bossScript } from "../bossFight";
import { castMiniMove } from "./moves";

export { miniVolleySettled } from "./moves";

function signatureOf(def: MiniBossDef): BossSignature | undefined {
  const { moves } = def;
  if (!moves) return undefined;
  return {
    every: MINI_SIGNATURE.every,
    telegraph: MINI_SIGNATURE.telegraph,
    cast: (e, count) => castMiniMove(def, moves[count % moves.length], e),
    strikes: (count) => moves[count % moves.length] !== "call",
  };
}

export function miniProfile(def: MiniBossDef): BossProfile {
  return {
    epithet: def.epithet,
    power: def.power,
    hp: def.hp,
    light: def.light,
    adds: def.adds,
    drivesPhase: true,
    signature: signatureOf(def),
    script: bossScript(def.base),
  };
}
