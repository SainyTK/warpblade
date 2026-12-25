import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { YUN_ASCENSIONS, YUN_TECHNIQUES } from "./techniques";

export const YUN_FORMS: HeroForms = {
  base: {
      id: "base",
      name: "Sword Sage",
      blurb: "Send swords past the foes, then call them back through everyone between.",
      buttons: {
        light: "Send a sword ahead. It stays where it lands.",
        heavy: "Recall: every sword flies back to you, cutting all between.",
        evade: "A gliding step. Hold jump to float.",
        core: "Tap: planted swords leap the way you hold. Hold: swords in hand circle and guard you.",
        skill: "Sword Rain on the farthest planted sword.",
        burst: "Ten Thousand Swords fall ahead of you.",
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
        light: "Send two swords at once.",
        heavy: "Recall, high and low.",
        evade: "A step on the wind.",
        core: "Swords in hand circle twice as wide.",
        skill: "Heaven's Rain follows you as you fly.",
        burst: "Ten Thousand Swords from both sides.",
      },
      look: { ramp: RAMPS.crystal, accent: "#c4f0ff" },
      stats: { hp: 0.92, attack: 1, speed: 1.05 },
    },
    {
      id: "mirror",
      name: "Mirror Sage",
      blurb: "Two mirrored swords. Turn a blow around and push or pull the whole crowd.",
      buttons: {
        light: "The white sword pushes foes away.",
        heavy: "The black sword pulls foes in.",
        evade: "A half-circle step around the foe.",
        core: "Turn a gold blow or a shot into the foes on the other side.",
        skill: "Still Water: a circle where shots turn back.",
        burst: "Great Ultimate: the field turns around you.",
      },
      look: { ramp: RAMPS.steel, accent: "#e6ecf6" },
      stats: { hp: 1.08, attack: 1.08, speed: 1 },
    },
  ],
  techniques: YUN_TECHNIQUES,
  ascensions: YUN_ASCENSIONS,
};
