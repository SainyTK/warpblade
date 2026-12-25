import type { SkillDef } from "../../../../types/skill";
import { evolvedRow, levelRows } from "../../../../utils/skillRows";
import { drillEvolved, onDrill } from "./drill";

/** values: `damage` attack damage a wound deals each tick per stack, `max` stacks, `blade` the string's own blows lay wounds, `chill` seconds a wound slows, `spread` a foe that dies wounded passes its wounds on, `burst` attack damage per stack when a foe reaches its most */
const LEVELS = levelRows([
  { text: "Echo thrusts leave qi wounds that cut over time.", values: { damage: 0.12, max: 3 } },
  { text: "Wound damage 0.12 to 0.15.", values: { damage: 0.15 } },
  { text: "New: wounds stack to 6.", values: { max: 6 } },
  { text: "Wound damage 0.15 to 0.18.", values: { damage: 0.18 } },
  { text: "New: the string's own blows lay wounds too.", values: { blade: 1 } },
  { text: "Wound damage 0.18 to 0.24.", values: { damage: 0.24 } },
  { text: "New: wounded foes are slowed.", values: { chill: 0.6 } },
  { text: "New: a foe that dies wounded passes its wounds on; damage 0.34.", values: { spread: 1, damage: 0.34 } },
]);

const DRILL_LEVELS = onDrill(LEVELS, [
  { text: "Cuts leave qi wounds that cut over time.", drill: {} },
  { text: "Wound damage 0.12 to 0.15.", drill: {} },
  { text: "New: wounds stack to 6.", drill: {} },
  { text: "Wound damage 0.15 to 0.18.", drill: {} },
  { text: "New: sword arts lay wounds too.", drill: { spells: 1 } },
  { text: "Wound damage 0.18 to 0.24.", drill: {} },
  { text: "New: wounded foes are slowed.", drill: {} },
  { text: "New: a foe that dies wounded passes its wounds on; damage 0.34.", drill: {} },
]);

export const LINGERING_QI: SkillDef = {
  id: "yu_wound",
  name: "Lingering Qi",
  kind: "dot",
  element: "void",
  risk: "easy",
  button: "auto",
  roles: ["boss"],
  text: "Your cuts leave qi wounds that cut foes over time.",
  levels: DRILL_LEVELS,
  evolution: {
    partner: "yu_fan",
    name: "Qi Burst",
    text: "Wounds burst when a foe carries the most it can, for 0.8 attack damage a stack.",
    row: drillEvolved(
      DRILL_LEVELS[7],
      evolvedRow(LEVELS[7], "Full wounds burst.", { burst: 0.8 }),
      "Full wounds burst.",
      {},
    ),
  },
};
