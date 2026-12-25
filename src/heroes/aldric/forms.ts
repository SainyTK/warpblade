import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { ALDRIC_ASCENSIONS, ALDRIC_TECHNIQUES } from "./techniques";

export const ALDRIC_FORMS: HeroForms = {
  base: {
    id: "base",
    name: "Shield Knight",
    blurb: "Hold the shield up to store Oath from every blow. Spend it all on Judgement.",
    buttons: {
      light: "Three cuts. The first two spend Oath to take gold blows from the front.",
      heavy: "Shield bash. Hold to pour Oath into Judgement.",
      evade: "Shield charge: drive foes into an edge, a gate or a big foe to break them.",
      core: "Hold the shield up to store Oath. Its first moment throws the blow back.",
      skill: "Shield Throw: bounces between foes. No guard until it returns.",
      burst: "Aegis Dawn: a dome that stops every blow, then bursts with all it stopped.",
    },
    look: { ramp: RAMPS.gold, accent: "#ffd76a" },
    stats: { hp: 1, attack: 1, speed: 1 },
  },
  classes: [
    {
      id: "lightwarden",
      name: "Lightwarden",
      blurb:
        "Every blow the tower shield stops hallows the ground. It heals you and the crystal, and Judgement calls light on every foe there.",
      buttons: {
        light: "Three cuts of light, longer on hallowed ground.",
        heavy: "Tower bash. Hold for Judgement: a pillar on every foe over hallowed ground.",
        evade: "Shield charge. Foes it slams leave hallowed ground.",
        core: "Plant the tower shield. Blows it stops hallow the ground.",
        skill: "Sunlit Bulwark: a wall of light that holds foes back.",
        burst: "Aegis Dawn: the dome bursts over the whole screen and hallows the ground.",
      },
      look: { ramp: RAMPS.dawn, accent: "#fff0ae" },
      stats: { hp: 1.1, attack: 1, speed: 0.98 },
    },
    {
      id: "oathbreaker",
      name: "Oathbreaker",
      blurb: "No shield. Bear the blows, turn them into Wrath, and let it all out.",
      buttons: {
        light: "Savage cuts, bigger with Wrath. Four of them from half Wrath.",
        heavy: "Cleave. Hold to let all Wrath out as a quake.",
        evade: "A shoulder rush that cannot be stopped.",
        core: "Bear it: take less, keep moving, store Wrath. Its first moment throws a gold blow back.",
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
