import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { ALDRIC_ASCENSIONS, ALDRIC_TECHNIQUES } from "./techniques";

export const ALDRIC_FORMS: HeroForms = {
  base: {
    id: "base",
    name: "Shield Knight",
    blurb: "Raise the shield: foes near turn on you, and every blow it stops is Oath. Spend it on Judgement.",
    buttons: {
      light: "Three cuts. The first two spend Oath to take gold blows.",
      heavy: "Shield bash. Hold to pour Oath into Judgement.",
      evade: "Shield charge: slam foes into an edge or a big foe.",
      core: "Hold the shield to store Oath. A perfect guard counters.",
      skill: "Shield Throw: bounces off foes. No guard until it returns.",
      burst: "Aegis Dawn: a dome stops every blow, then bursts with it.",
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
        heavy: "Tower bash. Hold for Judgement and pillars of light.",
        evade: "Shield charge. Foes it slams leave hallowed ground.",
        core: "Plant the tower shield. Blows it stops hallow the ground.",
        skill: "Sunlit Bulwark: a wall of light that holds foes back.",
        burst: "Aegis Dawn: the dome bursts over the whole screen.",
      },
      look: { ramp: RAMPS.dawn, accent: "#fff0ae" },
      stats: { hp: 1.1, attack: 1, speed: 0.98 },
    },
    {
      id: "oathbreaker",
      name: "Oathbreaker",
      blurb: "No shield. Bear the blows, turn them into Wrath, and let it all out.",
      buttons: {
        light: "Savage cuts, bigger with Wrath. Four from half Wrath.",
        heavy: "Cleave. Hold to let all Wrath out as a quake.",
        evade: "A shoulder rush that cannot be stopped.",
        core: "Bear it: take less, store Wrath. Defiance counters.",
        skill: "Chains of Oath: drag every foe near to you.",
        burst: "Black Verdict: Wrath stays full for eight seconds.",
      },
      look: { ramp: RAMPS.blood, accent: "#ff6a4a" },
      stats: { hp: 1.05, attack: 1.05, speed: 1 },
    },
  ],
  techniques: ALDRIC_TECHNIQUES,
  ascensions: ALDRIC_ASCENSIONS,
};
