import { addStacks } from "../../game/enemies/skillStatus";
import { progress } from "../../game/state";
import type { ArtDef, ArtLevel } from "../../types/art";
import { levelRow } from "../../utils/levelRow";
import { drawMireBolt, drawMireImpact } from "./artLook";

const POISON = { every: 0.5, duration: 4 } as const;

const ROT = [
  { stacks: 1, cap: 4, share: 0.062, slow: 1.0 },
  { stacks: 2, cap: 5, share: 0.074, slow: 1.2 },
  { stacks: 2, cap: 6, share: 0.086, slow: 1.4 },
  { stacks: 3, cap: 7, share: 0.098, slow: 1.6 },
  { stacks: 3, cap: 8, share: 0.11, slow: 1.8 },
] as const;

const level = (at: number, damageTimesAttack: number, radius: number, range: number): ArtLevel => ({
  damageTimesAttack,
  radius,
  range,
  speed: 190,
  delay: 0,
  freeze: 0,
  effects: [
    { label: "poison", value: ROT[at].stacks, unit: "stacks" },
    { label: "poison cap", value: ROT[at].cap, unit: "stacks" },
    { label: "slow", value: ROT[at].slow, unit: "seconds" },
  ],
});

export const mirespit: ArtDef = {
  id: "mirespit",
  name: "Mire Spit",
  text: "Spit bog rot that poisons and slows.",
  element: "venom",
  color: 0x8fd14f,
  core: 0xe8ffb0,
  look: "flame",
  levels: [
    level(0, 4.0, 22, 130),
    level(1, 5.0, 25, 140),
    level(2, 6.4, 28, 150),
    level(3, 8.0, 32, 160),
    level(4, 11.0, 38, 175),
  ],
  status(foe, at) {
    const rot = levelRow(ROT, at);
    addStacks(foe, "mirespit", {
      stacks: rot.stacks,
      max: rot.cap,
      damage: progress.stats.ap * rot.share,
      every: POISON.every,
      duration: POISON.duration,
    });
    foe.chill = Math.max(foe.chill, rot.slow);
  },
  drawBolt: drawMireBolt,
  drawImpact: drawMireImpact,
};
