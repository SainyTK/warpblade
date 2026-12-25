import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { VESPER_ASCENSIONS, VESPER_TECHNIQUES } from "./techniques";

export const VESPER_FORMS: HeroForms = {
  base: {
    id: "base",
    name: "Twin Blade",
    blurb: "J is Dusk, K is Dawn. Weave both: five steps, then a finisher.",
    buttons: {
      light: "Dusk: long, wide cuts that mark.",
      heavy: "Dawn: quick, close stabs that mark and break.",
      evade: "A flip over the foe ahead.",
      core: "Leave your shadow, then trade places. It repeats finishers.",
      skill: "Eclipse Wheel: both blades fly out, cross and return.",
      burst: "Total Eclipse: the light goes out and both marks fall on everyone.",
    },
    look: { ramp: RAMPS.dusk, accent: "#c8a8ff" },
    stats: { hp: 1, attack: 1, speed: 1 },
  },
  classes: [
    {
      id: "eclipse",
      name: "Eclipse Dancer",
      blurb: "Balance both blades to fill the halo. The Eclipse heals you, and gold blows only graze you.",
      buttons: {
        light: "Dusk steps. A change of blade turns and cuts both sides.",
        heavy: "Dawn steps. In Eclipse every press strikes with both blades.",
        evade: "A spinning step that cuts both sides and counters gold.",
        core: "Leave your shadow. It dances your last three steps.",
        skill: "Corona: a ring of light and dark that marks both blades.",
        burst: "Total Eclipse, with both blades joined to its end.",
      },
      look: { ramp: RAMPS.dawn, accent: "#ffe08a" },
      stats: { hp: 1.2, attack: 1.2, speed: 1.05 },
    },
    {
      id: "nightshade",
      name: "Nightshade",
      blurb: "Vanish, strike from behind, vanish again.",
      buttons: {
        light: "Dusk cuts, twice as strong into a foe's back.",
        heavy: "Poisoned Dawn daggers, thrown.",
        evade: "A roll through foes. A perfect roll hides you.",
        core: "Vanish. The next blow assassinates; a kill returns Veil and HP.",
        skill: "Black Veil: a cloud that hides you and blinds foes.",
        burst: "Hundred Knives: an assassination on every foe in sight.",
      },
      look: { ramp: RAMPS.jade, accent: "#7affc0" },
      stats: { hp: 1.35, attack: 1.3, speed: 1.1 },
    },
  ],
  techniques: VESPER_TECHNIQUES,
  ascensions: VESPER_ASCENSIONS,
};
