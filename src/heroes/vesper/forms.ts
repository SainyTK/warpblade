import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { VESPER_ASCENSIONS, VESPER_TECHNIQUES } from "./techniques";

export const VESPER_FORMS: HeroForms = {
  base: {
      id: "base",
      name: "Twin Blade",
      blurb: "J is Dusk, K is Dawn. Both marks on one foe burst as an Eclipse.",
      buttons: {
        light: "Dusk: long, wide cuts that mark.",
        heavy: "Dawn: quick, close stabs that mark and break.",
        evade: "A flip over the foe ahead.",
        core: "Leave your shadow. Press again to trade places with it.",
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
      blurb: "Stay balanced and both blades strike as one.",
      buttons: {
        light: "Dusk cuts that keep the balance alive.",
        heavy: "Dawn stabs that keep the balance alive.",
        evade: "A spinning step that strikes on both sides.",
        core: "Leave your shadow. It dances your last three steps.",
        skill: "Corona: a ring of light and dark around you.",
        burst: "Total Eclipse, with both blades joined to its end.",
      },
      look: { ramp: RAMPS.dawn, accent: "#ffe08a" },
      stats: { hp: 1, attack: 1.06, speed: 1.05 },
    },
    {
      id: "nightshade",
      name: "Nightshade",
      blurb: "Vanish, strike from behind, vanish again.",
      buttons: {
        light: "Dusk cuts, far stronger from behind.",
        heavy: "Poisoned Dawn daggers, thrown.",
        evade: "A roll into shadow.",
        core: "Vanish. The next blow assassinates, and a kill hides you again.",
        skill: "Black Veil: a cloud that hides you and blinds foes.",
        burst: "Hundred Knives: an assassination on every foe in sight.",
      },
      look: { ramp: RAMPS.jade, accent: "#7affc0" },
      stats: { hp: 0.88, attack: 1.1, speed: 1.1 },
    },
  ],
  techniques: VESPER_TECHNIQUES,
  ascensions: VESPER_ASCENSIONS,
};
