import { ignite } from "../../game/enemies/burn";
import { game } from "../../game/state";
import { surfaceBelow } from "../../game/world";
import type { ArtDef, ArtLevel } from "../../types/art";
import { levelRow } from "../../utils/levelRow";
import { createSlagPatch, igniteAround } from "./flare/patch";
import { drawForgeFlareImpact } from "./flare/pillar";

const PATCH_SHARE = 0.7;

const HEAT = [
  { burn: 1.9, patch: 1.6 },
  { burn: 2.2, patch: 1.9 },
  { burn: 2.5, patch: 2.2 },
  { burn: 2.8, patch: 2.5 },
  { burn: 3.1, patch: 2.8 },
] as const;

const level = (at: number, damageTimesAttack: number, radius: number, range: number): ArtLevel => ({
  damageTimesAttack,
  radius,
  range,
  speed: null,
  delay: 0.1,
  freeze: 0,
  effects: [
    { label: "burn", value: HEAT[at].burn, unit: "seconds" },
    { label: "molten floor", value: HEAT[at].patch, unit: "seconds" },
  ],
});

const LEVELS = [
  level(0, 4.2, 20, 130),
  level(1, 5.3, 23, 140),
  level(2, 6.6, 27, 150),
  level(3, 8.2, 31, 165),
  level(4, 11.2, 36, 180),
] as const;

export const forgeflare: ArtDef = {
  id: "forgeflare",
  name: "Forge Flare",
  text: "Molten iron erupts from the floor ahead.",
  element: "blaze",
  color: 0xff8a3c,
  core: 0xfff0b0,
  look: "flame",
  levels: LEVELS,
  status(foe, at) {
    ignite(foe, levelRow(HEAT, at).burn);
  },
  burst(x, y, at) {
    const { radius } = levelRow(LEVELS, at);
    const heat = levelRow(HEAT, at);
    const floor = surfaceBelow(x, y - 4);
    igniteAround(x, floor, radius, heat.burn);
    game.fx.push(createSlagPatch(x, floor, radius * PATCH_SHARE, heat.patch));
  },
  drawImpact: drawForgeFlareImpact,
};
