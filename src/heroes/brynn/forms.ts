import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { BRYNN_ASCENSIONS, BRYNN_TECHNIQUES } from "./techniques";

export const BRYNN_FORMS: HeroForms = {
  base: {
    id: "base",
    name: "Heavy Blade",
    blurb:
      "Hold J to charge through three tiers and let go on a pulse for a True blow. While charging, gold blows cost half and feed Fury.",
    buttons: {
      light: "Tap: a slow, wide swing. Hold: charge, and let go on a pulse for a True blow.",
      heavy: "Shoulder tackle with armour. During a charge it keeps the charge and lifts it one tier.",
      evade: "A heavy roll.",
      core: "Roar: spend 50 Fury to stagger all near and start the next charge at tier two.",
      skill: "Quake Cleaver: a wave of stone along the floor.",
      burst: "World Splitter: one blow for the whole screen.",
    },
    look: { ramp: RAMPS.amber, accent: "#ff9a5a" },
    stats: { hp: 1, attack: 1.1, speed: 1 },
  },
  classes: [
    {
      id: "earthshaker",
      name: "Earthshaker",
      blurb:
        "Every release sends a wave along the floor and raises slabs. Build the wall, then smash it into the crowd.",
      buttons: {
        light: "Tap: a stone hammer. Hold: charge; tier two and three raise a slab where the wave stops.",
        heavy: "Shoulder tackle. A tackled slab rolls through the crowd. Heavy blows smash slabs into rock.",
        evade: "A roll through your own slabs.",
        core: "Roar: every slab bursts into flying rock, and the next charge starts at tier two.",
        skill: "Upheaval: a row of tall slabs bursts up ahead.",
        burst: "World Splitter, and the ground keeps breaking.",
      },
      look: { ramp: RAMPS.sand, accent: "#e8c07a" },
      stats: { hp: 1.2, attack: 1.05, speed: 0.96 },
    },
    {
      id: "berserker",
      name: "Blood Berserker",
      blurb: "Pay for charges with blood and take it back with every blow. The lower her HP, the faster she is.",
      buttons: {
        light: "Tap: quick saw cuts. Hold: each tier comes at once for 4% HP.",
        heavy: "Tackle for 5% HP, given back if it kills. During a charge it lifts it one tier.",
        evade: "A cutting lunge in place of a roll.",
        core: "Blood Roar: for 15% HP, 5 s of stronger blows that nothing stops.",
        skill: "Rend: a leap that drinks from all it hits.",
        burst: "Red World: everything in sight is cut, and HP cannot fall below 1 for 6 s.",
      },
      look: { ramp: RAMPS.blood, accent: "#ff5a4a" },
      stats: { hp: 0.95, attack: 1.22, speed: 1.1 },
    },
  ],
  techniques: BRYNN_TECHNIQUES,
  ascensions: BRYNN_ASCENSIONS,
};
