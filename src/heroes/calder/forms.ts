import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { CALDER_ASCENSIONS, CALDER_TECHNIQUES } from "./techniques";

export const CALDER_FORMS: HeroForms = {
  base: {
      id: "base",
      name: "Trigger Blade",
      blurb: "Press U as a cut lands to fire. Reload on the mark for hot rounds.",
      buttons: {
        light: "Three cuts. U as one lands fires the trigger.",
        heavy: "Stab and fire point-blank: launches.",
        evade: "A backward hop on a blank round.",
        core: "Shoot. The recoil moves you, and lifts you in the air. Empty: reload on the mark.",
        skill: "Grenade Round: any shot sets it off.",
        burst: "Full Burst: every round at once, and again.",
      },
      look: { ramp: RAMPS.powder, accent: "#ffb43c" },
      stats: { hp: 1, attack: 1, speed: 1 },
    },
  classes: [
    {
      id: "siege",
      name: "Siege Gunner",
      blurb: "Brace and fire a beam. Every reload changes the shell.",
      buttons: {
        light: "Two heavy cuts.",
        heavy: "Point-blank cannon.",
        evade: "A step on the cannon's recoil.",
        core: "Hold to brace and charge the beam. Shells turn from fire to ice to shock.",
        skill: "Mortar: three shells from above.",
        burst: "Siege Line: a beam across the screen.",
      },
      look: { ramp: RAMPS.amber, accent: "#ff8f4a" },
      stats: { hp: 1.15, attack: 1.15, speed: 0.9 },
    },
    {
      id: "deadeye",
      name: "Deadeye",
      blurb: "Eight rounds, two guns, and a coin to bounce them from.",
      buttons: {
        light: "Cut and shoot in one motion.",
        heavy: "Two guns, crossed: launches.",
        evade: "A slide that reloads two rounds.",
        core: "Shoot twice. A kill gives a round back.",
        skill: "Toss a coin. Shoot it, and the shot finds every marked foe.",
        burst: "High Noon: mark them all, then fire once.",
      },
      look: { ramp: RAMPS.gold, accent: "#ffe08a" },
      stats: { hp: 0.92, attack: 1.08, speed: 1.08 },
    },
  ],
  techniques: CALDER_TECHNIQUES,
  ascensions: CALDER_ASCENSIONS,
};
