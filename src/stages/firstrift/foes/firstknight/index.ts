import type { EnemyKind } from "../../../../game/enemies/kinds/kind";
import { paintedFoe } from "../../../../game/enemies/moveset";
import type { Enemy } from "../../../../types/enemy";
import { RIFT_LIGHT } from "../../colors";
import { answerParry, isAwake, isParrying, swordsOf, watchKnight } from "../../knight";
import { ATTACKS } from "./attacks";
import { clipName } from "./clips";

const swordFlies = (e: Enemy): boolean => swordsOf(e).some((sword) => sword.flying);

const knight = paintedFoe({
  body: { half: 9, tall: 45 },
  role: "brute",
  light: RIFT_LIGHT,
  gait: { style: "march", speed: 56, keep: 62, back: 40 },
  attacks: ATTACKS,
  always(e) {
    watchKnight(e);
    answerParry(e);
  },
  more: {
    material: "armour",
    guardFrom: 1,
    guarding: isParrying,
    stance: isParrying,
    artVariant: (e) => (isAwake(e) ? "true" : null),
  },
});

export const firstknight: EnemyKind = {
  ...knight,
  artClips(e) {
    if (e.state === "charge" && swordFlies(e)) {
      return ["throw"];
    }
    return (knight.artClips?.(e) ?? []).map(clipName);
  },
};
