import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { BRYNN_ASCENSIONS, BRYNN_TECHNIQUES } from "./techniques";

export const BRYNN_FORMS: HeroForms = {
  base: {
      id: "base",
      name: "Heavy Blade",
      blurb: "Hold J to charge through three tiers. Let go on the pulse for a True blow.",
      buttons: {
        light: "Tap: a slow, wide swing. Hold: charge. Gold blows cost half while you charge.",
        heavy: "Shoulder tackle with armour. During a charge it lifts it one tier.",
        evade: "A heavy roll.",
        core: "Roar: spend Fury to stagger all near and start the next charge at tier two.",
        skill: "Quake Cleaver: a wave along the floor.",
        burst: "World Splitter: one blow for the whole screen.",
      },
      look: { ramp: RAMPS.amber, accent: "#ff9a5a" },
      stats: { hp: 1, attack: 1.1, speed: 1 },
    },
  classes: [
    {
      id: "earthshaker",
      name: "Earthshaker",
      blurb: "Every release shakes the ground and raises slabs to smash into the crowd.",
      buttons: {
        light: "Charged blows send waves and raise slabs.",
        heavy: "Tackle a slab and it flies.",
        evade: "A roll through your own slabs.",
        core: "Roar: every slab bursts.",
        skill: "Upheaval: a row of slabs ahead.",
        burst: "World Splitter, and the ground keeps breaking.",
      },
      look: { ramp: RAMPS.sand, accent: "#e8c07a" },
      stats: { hp: 1.2, attack: 1.05, speed: 0.96 },
    },
    {
      id: "berserker",
      name: "Blood Berserker",
      blurb: "Pay for charges with blood, take it back with every blow.",
      buttons: {
        light: "Charge at once for a little HP. Blows heal.",
        heavy: "Tackle that costs HP and gives it all back if it kills.",
        evade: "A lunge in place of a roll.",
        core: "Blood Roar: faster and stronger the lower your HP.",
        skill: "Rend: a leap that drinks from all it hits.",
        burst: "Red World: HP cannot fall below one for six seconds.",
      },
      look: { ramp: RAMPS.blood, accent: "#ff5a4a" },
      stats: { hp: 0.95, attack: 1.22, speed: 1.1 },
    },
  ],
  techniques: BRYNN_TECHNIQUES,
  ascensions: BRYNN_ASCENSIONS,
};
