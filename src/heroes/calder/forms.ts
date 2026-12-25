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
      heavy: "Stab Shot: fires a round and launches. Empty: a pommel.",
      evade: "Slide back on a blank round.",
      core: "Shoot with recoil. Empty or S and U: reload on the mark.",
      skill: "Grenade Round: any shot or cut sets it off.",
      burst: "Full Burst: every round at once, and again.",
    },
    look: { ramp: RAMPS.powder, accent: "#ffb43c" },
    stats: { hp: 1, attack: 1, speed: 1 },
  },
  classes: [
    {
      id: "siege",
      name: "Siege Gunner",
      blurb: "Brace and fire a beam. Every reload turns the shell: fire, ice, shock.",
      buttons: {
        light: "Two heavy cuts.",
        heavy: "Point-blank Cannon with the shell. Empty: a butt smash.",
        evade: "Recoil Step: a blank blast pushes foes off you.",
        core: "Hold to brace and charge a beam. Each reload turns the shell.",
        skill: "Mortar: three shells fall ahead.",
        burst: "Siege Line: a beam of every shell across the screen.",
      },
      look: { ramp: RAMPS.amber, accent: "#ff8f4a" },
      stats: { hp: 1.15, attack: 1.15, speed: 0.9 },
    },
    {
      id: "deadeye",
      name: "Deadeye",
      blurb: "Eight rounds, two guns. Mark foes, toss the coin, shoot it.",
      buttons: {
        light: "Four quick cuts. Hold U and every cut fires too.",
        heavy: "Crossed Guns: spends a round and launches.",
        evade: "A slide that loads two rounds.",
        core: "Quick Draw: a shot that marks. A kill gives back a round and HP.",
        skill: "Toss a coin. Shoot it to bounce to every marked foe.",
        burst: "High Noon: mark them all, then fire once.",
      },
      look: { ramp: RAMPS.gold, accent: "#ffe08a" },
      stats: { hp: 1.55, attack: 1.55, speed: 1.08 },
    },
  ],
  techniques: CALDER_TECHNIQUES,
  ascensions: CALDER_ASCENSIONS,
};
