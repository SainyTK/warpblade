import { addStacks } from "../../game/enemies/skillStatus";
import { game } from "../../game/state";
import type { ArtDef, ArtLevel } from "../../types/art";
import { levelRow } from "../../utils/levelRow";
import { createSporeburstCloud, poisonSpec, SPORE_SOURCE } from "./sporeburst/cloud";
import { drawSporeburstImpact } from "./sporeburst/drawImpact";

const CLOUD_SHARE = 0.8;

const SPORES = [
  { cap: 4, tick: 0.22, cloud: 3.0 },
  { cap: 5, tick: 0.28, cloud: 3.4 },
  { cap: 6, tick: 0.34, cloud: 3.8 },
  { cap: 7, tick: 0.4, cloud: 4.2 },
  { cap: 8, tick: 0.46, cloud: 4.6 },
] as const;

const level = (at: number, damageTimesAttack: number, radius: number, range: number): ArtLevel => ({
  damageTimesAttack,
  radius,
  range,
  speed: null,
  delay: 0.14,
  freeze: 0,
  effects: [
    { label: "poison cap", value: SPORES[at].cap, unit: "stacks" },
    { label: "cloud", value: SPORES[at].cloud, unit: "seconds" },
  ],
});

const LEVELS = [
  level(0, 4.0, 22, 130),
  level(1, 5.0, 25, 140),
  level(2, 6.4, 28, 150),
  level(3, 8.0, 32, 160),
  level(4, 11.0, 38, 175),
] as const;

export const sporeburst: ArtDef = {
  id: "sporeburst",
  name: "Spore Burst",
  text: "Spores burst on the foe ahead and linger, poisoning.",
  element: "venom",
  color: 0xc6e05a,
  core: 0xf8ffd0,
  look: "flame",
  levels: LEVELS,
  status(foe, at) {
    addStacks(foe, SPORE_SOURCE, poisonSpec(levelRow(SPORES, at)));
  },
  burst(x, y, at) {
    const { radius } = levelRow(LEVELS, at);
    const spores = levelRow(SPORES, at);
    game.fx.push(createSporeburstCloud(x, y, radius * CLOUD_SHARE, spores.cloud, spores));
  },
  drawImpact: drawSporeburstImpact,
};
