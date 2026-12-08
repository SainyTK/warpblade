import type { ArtDef, ArtLevel } from "../../types/art";
import { levelRow } from "../../utils/levelRow";
import { drawFrostBurst, frostSpray } from "./rimefang/burst";
import { drawFang } from "./rimefang/fang";

const SLOW = [2.6, 3.2, 3.8, 4.4, 5.0] as const;

const level = (at: number, damageTimesAttack: number, radius: number, range: number, freeze: number): ArtLevel => ({
  damageTimesAttack,
  radius,
  range,
  speed: 210,
  delay: 0,
  freeze,
  effects: [{ label: "slow", value: SLOW[at], unit: "seconds" }],
});

export const rimefang: ArtDef = {
  id: "rimefang",
  name: "Rime Fang",
  text: "A fang of ice that freezes what it bites.",
  element: "frost",
  color: 0x7fdcf6,
  core: 0xf4feff,
  look: "shard",
  levels: [
    level(0, 4.0, 22, 130, 1.0),
    level(1, 5.0, 25, 140, 1.25),
    level(2, 6.4, 29, 150, 1.5),
    level(3, 8.0, 33, 160, 1.75),
    level(4, 11.0, 38, 175, 2.1),
  ],
  status(foe, at) {
    foe.chill = Math.max(foe.chill, levelRow(SLOW, at));
  },
  burst: frostSpray,
  drawBolt: drawFang,
  drawImpact: drawFrostBurst,
};
