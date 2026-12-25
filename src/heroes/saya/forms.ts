import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { SAYA_ASCENSIONS, SAYA_TECHNIQUES } from "./techniques";

export const SAYA_FORMS: HeroForms = {
  base: {
      id: "base",
      name: "Quickdraw",
      blurb: "Hold J and let go on the glint. Sheathe with K and every wound opens.",
      buttons: {
        light: "Tap: a scabbard blow. Hold: the draw. Let go on the glint for a Perfect Draw.",
        heavy: "Sheathe: every open wound bursts.",
        evade: "A low slide.",
        core: "Flowing Step: pass through a blow and the draw is ready at once.",
        skill: "Moon Ring: a cut all around you.",
        burst: "Stillness: the world stops. Place your cuts, and they all land together.",
      },
      look: { ramp: RAMPS.storm, accent: "#9fb4ff" },
      stats: { hp: 1, attack: 1, speed: 1 },
    },
  classes: [
    {
      id: "petalblade",
      name: "Petalblade",
      blurb: "Wounds stack like petals and spread when the blade is sheathed.",
      buttons: {
        light: "Draws that open two wounds at once.",
        heavy: "Sheathe: wounds burst and spread to foes near.",
        evade: "A slide that scatters petals.",
        core: "Flowing Step that wounds all it passes.",
        skill: "Petal Storm: petals circle you and open wounds.",
        burst: "Stillness, with every cut blooming.",
      },
      look: { ramp: RAMPS.petal, accent: "#ffc2dc" },
      stats: { hp: 0.95, attack: 1, speed: 1 },
    },
    {
      id: "ronin",
      name: "Storm Ronin",
      blurb: "A draw that kills is followed by another, for as long as each cut kills.",
      buttons: {
        light: "Draws charge twice as fast and strike with lightning.",
        heavy: "Sheathe: lightning falls on every wound.",
        evade: "A flash step.",
        core: "Flash Draw: strike the next foe in your path. Free after a kill.",
        skill: "Thunder Stance: the next three draws need no charge.",
        burst: "Raijin: draw after draw until nothing stands.",
      },
      look: { ramp: RAMPS.storm, accent: "#8ec8ff" },
      stats: { hp: 0.88, attack: 1.12, speed: 1.08 },
    },
  ],
  techniques: SAYA_TECHNIQUES,
  ascensions: SAYA_ASCENSIONS,
};
