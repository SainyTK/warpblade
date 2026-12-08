import { game } from "../../game/state";
import type { ArtDef, ArtLevel } from "../../types/art";
import { createRollOn, drawTideBolt, drawTideImpact, markWithInk, TIDE } from "./inkTide";

const RADIUS = [22, 25, 28, 32, 38] as const;
const RANGE = [130, 140, 150, 160, 175] as const;

const level = (i: number): ArtLevel => ({
  damageTimesAttack: TIDE.levels[i].damage,
  radius: RADIUS[i],
  range: RANGE[i],
  speed: 150,
  delay: 0,
  freeze: 0,
  effects: [
    { label: "roll", value: TIDE.levels[i].roll, unit: "px" },
    { label: "mark", value: TIDE.levels[i].mark, unit: "seconds" },
    { label: "mark damage", value: TIDE.levels[i].bonus, unit: "percent" },
  ],
});

export const inkwave: ArtDef = {
  id: "inkwave",
  name: "Ink Tide",
  text: "Rolling ink hits and marks foes.",
  element: "void",
  color: 0x6a5cff,
  core: 0xd8d2ff,
  look: "shard",
  levels: [level(0), level(1), level(2), level(3), level(4)],
  status: markWithInk,
  burst(x, y, at) {
    game.fx.push(createRollOn(x, y, at));
  },
  drawBolt: drawTideBolt,
  drawImpact: drawTideImpact,
};
