import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { SAYA_ASCENSIONS, SAYA_TECHNIQUES } from "./techniques";

export const SAYA_FORMS: HeroForms = {
  base: {
    id: "base",
    name: "Quickdraw",
    blurb: "Hold J and let go on the glint. Sheathe with K and every wound bursts.",
    buttons: {
      light: "Tap: scabbard blow. Hold, let go on the glint: Perfect Draw.",
      heavy: "Sheathe: every wound bursts. No wound: an overhead cut.",
      evade: "A low slide.",
      core: "Flowing Step: pass through a blow and the draw is ready.",
      skill: "Moon Ring: a cut all around that opens wounds.",
      burst: "Stillness: the world holds. Place cuts; they land as one.",
    },
    look: { ramp: RAMPS.steel, accent: "#9fb4ff" },
    stats: { hp: 1, attack: 1, speed: 1 },
  },
  classes: [
    {
      id: "petalblade",
      name: "Petalblade",
      blurb: "Wounds stack to five and jump to the foes near by each time she sheathes.",
      buttons: {
        light: "Taps gather foes in. A Perfect Draw opens two wounds.",
        heavy: "Sheathe: wounds burst and jump on. No wound: a rising cut.",
        evade: "A slide that scatters petals.",
        core: "Flowing Step: wounds every foe it passes.",
        skill: "Petal Storm: petals circle you and wound what they touch.",
        burst: "Stillness: every cut opens wounds, then all of them burst.",
      },
      look: { ramp: RAMPS.petal, accent: "#ffc2dc" },
      stats: { hp: 0.95, attack: 1, speed: 1 },
    },
    {
      id: "ronin",
      name: "Storm Ronin",
      blurb: "No scabbard. A draw that kills flashes on to the next foe, for as long as each cut kills.",
      buttons: {
        light: "Fast draws. A gold blow in the glint is cut down.",
        heavy: "Lightning falls on every wound. No wound: a thunder chop.",
        evade: "A flash step.",
        core: "Flash Draw: a petal to cut through a foe. Free in a chain.",
        skill: "Thunder Stance: the next three draws need no charge.",
        burst: "Raijin: flash from foe to foe, then lightning on them all.",
      },
      look: { ramp: RAMPS.storm, accent: "#8ec8ff" },
      stats: { hp: 0.88, attack: 1.12, speed: 1.08 },
    },
  ],
  techniques: SAYA_TECHNIQUES,
  ascensions: SAYA_ASCENSIONS,
};
