import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { YUN_ASCENSIONS, YUN_TECHNIQUES } from "./techniques";

export const YUN_FORMS: HeroForms = {
  base: {
    id: "base",
    name: "Sword Sage",
    blurb: "Send swords past the foes, let them rest, then call them back through all between.",
    buttons: {
      light: "Send a sword ahead; it stays where it ends. S: plant it.",
      heavy: "Recall every sword through all between. None out: a cut.",
      evade: "A step on the air, also in the air. Hold jump to glide.",
      core: "Tap: planted swords leap the held way. Hold: sword ring.",
      skill: "Sword Rain on the farthest planted sword.",
      burst: "Ten Thousand Swords fall ahead, then all fly home.",
    },
    look: { ramp: RAMPS.jade, accent: "#8ff0c8" },
    stats: { hp: 1, attack: 1, speed: 1 },
  },
  classes: [
    {
      id: "immortal",
      name: "Sword Immortal",
      blurb: "Eight swords, two at a time, and one to ride.",
      buttons: {
        light: "Send two swords, high and low. From the air, down.",
        heavy: "Recall: the high swords first, then the low ones.",
        evade: "A wind step. Hold jump in the air to ride a sword.",
        core: "Tap: planted swords leap. Hold: a ring twice as wide.",
        skill: "Heaven's Rain falls under you as you go.",
        burst: "Ten Thousand Swords sweep in from both sides.",
      },
      look: { ramp: RAMPS.crystal, accent: "#c4f0ff" },
      stats: { hp: 1.1, attack: 1.12, speed: 1.05 },
    },
    {
      id: "mirror",
      name: "Mirror Sage",
      blurb: "Two mirrored swords. Turn a blow around and push or pull the whole crowd.",
      buttons: {
        light: "The white sword pushes foes away, into other foes.",
        heavy: "The black sword pulls foes in and breaks them.",
        evade: "A half-circle step through the foe. Hold jump to glide.",
        core: "Redirect: a gold blow or shot met now hits the far side.",
        skill: "Still Water: inside it, shots turn back.",
        burst: "Great Ultimate: the field turns and is thrown outward.",
      },
      look: { ramp: RAMPS.steel, accent: "#e6ecf6" },
      stats: { hp: 1.08, attack: 1.08, speed: 1 },
    },
  ],
  techniques: YUN_TECHNIQUES,
  ascensions: YUN_ASCENSIONS,
};
