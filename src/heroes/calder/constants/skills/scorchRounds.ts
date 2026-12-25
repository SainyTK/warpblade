import type { SkillDef } from "../../../../types/skill";
import { evolvedRow, levelRows } from "../../../../utils/skillRows";

/** values: `damage` attack damage a tick per stack, `max` stacks, `splash` the blast's splash burns too, `shots` every round's blast burns its foes, `spread` a burning foe that falls passes its fire on, `consume` attack damage per stack when a Trigger consumes `at` stacks or more */
const LEVELS = levelRows([
  { text: "Rounds fired into the wound set the foe burning.", values: { damage: 0.25, max: 4 } },
  { text: "New: every round's blast burns its foes.", values: { shots: 1 } },
  { text: "Burn 0.25 to 0.35.", values: { damage: 0.35 } },
  { text: "New: the blast's splash burns too.", values: { splash: 1 } },
  { text: "Burn 0.35 to 0.42.", values: { damage: 0.42 } },
  { text: "New: a burning foe that falls sets the nearest foe alight.", values: { spread: 1 } },
  { text: "New: up to 8 stacks.", values: { max: 8 } },
  { text: "Burn 0.42 to 0.8.", values: { damage: 0.8 } },
]);

export const SCORCH_ROUNDS: SkillDef = {
  id: "ca_scorch",
  name: "Scorch Rounds",
  kind: "dot",
  element: "blaze",
  risk: "timed",
  button: "auto",
  roles: ["boss"],
  text: "A round fired into the wound sets the foe burning green.",
  levels: LEVELS,
  evolution: {
    partner: "ca_flare",
    name: "Phosphor Heart",
    text: "A round into a foe burning with 4 stacks or more consumes the fire in one burst.",
    row: evolvedRow(LEVELS[7], "Wound rounds consume 4 or more stacks in a burst.", { consume: 2.5, at: 4 }),
  },
};
