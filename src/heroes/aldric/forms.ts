import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { ALDRIC_ASCENSIONS, ALDRIC_TECHNIQUES } from "./techniques";

export const ALDRIC_FORMS: HeroForms = {
  base: {
      id: "base",
      name: "Shield Knight",
      blurb: "Hold the shield up to store Oath from every blow. Spend it all on Judgement.",
      buttons: {
        light: "Three cuts from behind the shield.",
        heavy: "Shield bash. Hold to spend Oath on Judgement.",
        evade: "Shield charge: carry foes into walls and each other.",
        core: "Hold the shield. The first moment throws the blow back.",
        skill: "Shield Throw: bounces between foes. No guard until it returns.",
        burst: "Aegis Dawn: a dome that bursts with all it stopped.",
      },
      look: { ramp: RAMPS.gold, accent: "#ffd76a" },
      stats: { hp: 1, attack: 1, speed: 1 },
    },
  classes: [
    {
      id: "lightwarden",
      name: "Lightwarden",
      blurb: "Oath becomes hallowed ground that heals you and the crystal, and calls light on every foe in it.",
      buttons: {
        light: "Three cuts of light, longer on hallowed ground.",
        heavy: "Judgement: a pillar on every foe on hallowed ground.",
        evade: "Shield charge that leaves hallowed ground.",
        core: "Hold the tower shield. Blows it stops hallow the ground.",
        skill: "Sunlit Bulwark: shield and ground at the crystal's side.",
        burst: "Aegis Dawn over the whole screen.",
      },
      look: { ramp: RAMPS.dawn, accent: "#fff0ae" },
      stats: { hp: 1.1, attack: 1, speed: 0.98 },
    },
    {
      id: "oathbreaker",
      name: "Oathbreaker",
      blurb: "No shield. Bear the blows, turn them into Wrath, and let it all out.",
      buttons: {
        light: "Three savage cuts, stronger with Wrath.",
        heavy: "Wrath Quake: spend it all around you.",
        evade: "A shoulder rush that cannot be stopped.",
        core: "Bear it: gold and red blows cost half and feed Wrath.",
        skill: "Chains of Oath: drag every foe near to you.",
        burst: "Black Verdict: Wrath stays full for eight seconds.",
      },
      look: { ramp: RAMPS.blood, accent: "#ff6a4a" },
      stats: { hp: 1.2, attack: 1.18, speed: 1 },
    },
  ],
  techniques: ALDRIC_TECHNIQUES,
  ascensions: ALDRIC_ASCENSIONS,
};
