import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { CERISE_ASCENSIONS, CERISE_TECHNIQUES } from "./techniques";

export const CERISE_FORMS: HeroForms = {
  base: {
      id: "base",
      name: "Duelist",
      blurb: "Press J on the glint to stay on the beat. Tempo makes every thrust longer and faster.",
      buttons: {
        light: "Five thrusts. Press on the glint for Tempo; a mashed press loses it.",
        heavy: "Lunge, one more stab for each Tempo spent.",
        evade: "A step back, or a pass through the foe ahead.",
        core: "Riposte stance. Meet a gold blow, then choose: J disarms, K runs the foe through.",
        skill: "Rose Flourish: a fan of thrusts, more with Tempo.",
        burst: "Crimson Finale: five dashes that double on the beat.",
      },
      look: { ramp: RAMPS.rose, accent: "#ff8fb0" },
      stats: { hp: 1, attack: 1, speed: 1 },
    },
  classes: [
    {
      id: "rosemaestra",
      name: "Rose Maestra",
      blurb: "On-beat blows plant roses that spread. One lunge makes them all bloom.",
      buttons: {
        light: "Thrusts that plant a rose on the beat.",
        heavy: "Lunge: every rose blooms, one after another.",
        evade: "A pass that scatters petals.",
        core: "Riposte stance. A met blow plants roses on everyone near.",
        skill: "Overture: roses rain in front of you.",
        burst: "Grand Finale: the whole screen blooms.",
      },
      look: { ramp: RAMPS.petal, accent: "#ffb8d2" },
      stats: { hp: 0.95, attack: 1, speed: 1.02 },
    },
    {
      id: "champion",
      name: "Crimson Champion",
      blurb: "Name a rival. All of its blows can be answered, and three ripostes bring it down.",
      buttons: {
        light: "Thrusts that hit a rival harder.",
        heavy: "Lunge at the rival from twice as far.",
        evade: "A pass behind the foe.",
        core: "Name the foe ahead a rival, or riposte its blow.",
        skill: "Challenge: the rival must come to you.",
        burst: "Last Duel: only you and the rival, for five seconds.",
      },
      look: { ramp: RAMPS.crimson, accent: "#ff6a6a" },
      stats: { hp: 1.1, attack: 1.15, speed: 1.03 },
    },
  ],
  techniques: CERISE_TECHNIQUES,
  ascensions: CERISE_ASCENSIONS,
};
