import type { ArtDef, ArtLevel } from "../../types/art";
import { drawGaleImpact, galeBurst } from "./gale";

const level = (damageTimesAttack: number, radius: number, range: number): ArtLevel => ({
  damageTimesAttack,
  radius,
  range,
  speed: null,
  delay: 0.08,
  freeze: 0,
  effects: [],
});

export const galecall: ArtDef = {
  id: "galecall",
  name: "Gale Call",
  text: "Thunder falls on the foe ahead and blows foes back.",
  element: "storm",
  color: 0xa8e4ff,
  core: 0xffffff,
  look: "spark",
  levels: [level(4.0, 22, 130), level(5.0, 25, 140), level(6.4, 28, 150), level(8.0, 32, 160), level(11.0, 38, 175)],
  burst: galeBurst,
  drawImpact: drawGaleImpact,
};
