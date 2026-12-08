import { ignite } from "../../game/enemies/burn";
import type { ArtDef, ArtLevel } from "../../types/art";
import { levelRow } from "../../utils/levelRow";
import { drawGloamImpact } from "./artLook";

const BURN = [2.0, 2.5, 3.0, 3.5, 4.0] as const;

const level = (at: number, damageTimesAttack: number, radius: number, range: number): ArtLevel => ({
  damageTimesAttack,
  radius,
  range,
  speed: null,
  delay: 0.12,
  freeze: 0,
  effects: [{ label: "burn", value: BURN[at], unit: "seconds" }],
});

export const gloamlantern: ArtDef = {
  id: "gloamlantern",
  name: "Gloam Lantern",
  text: "A ghost lantern drops and burns the foe ahead.",
  element: "blaze",
  color: 0x9f8cff,
  core: 0xf2eaff,
  look: "flame",
  levels: [
    level(0, 4.0, 22, 130),
    level(1, 5.0, 25, 140),
    level(2, 6.4, 28, 150),
    level(3, 8.0, 32, 160),
    level(4, 11.0, 38, 175),
  ],
  status(foe, at) {
    ignite(foe, levelRow(BURN, at));
  },
  drawImpact: drawGloamImpact,
};
