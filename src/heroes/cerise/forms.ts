import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { CERISE_ASCENSIONS, CERISE_TECHNIQUES } from "./techniques";

export const CERISE_FORMS: HeroForms = {
  base: {
    id: "base",
    name: "Duelist",
    blurb: "Press J on the glint to stay on the beat. Tempo makes every thrust longer and faster.",
    buttons: {
      light: "Five thrusts. A press on the glint gains Tempo.",
      heavy: "Lunge: spends all Tempo, one more stab for each.",
      evade: "Back steps away. Forward passes through the foe.",
      core: "Riposte: meet a gold blow, then J disarms, K runs through.",
      skill: "Rose Flourish: a fan of thrusts, more with Tempo.",
      burst: "Crimson Finale: five dashes, doubled on the glint.",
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
        light: "A waltz of three. On-beat blows plant roses.",
        heavy: "Lunge, and every rose blooms one after another.",
        evade: "A pass plants roses on the foes it crosses.",
        core: "Riposte. A met blow plants roses on all near you.",
        skill: "Overture: roses rain on every foe ahead.",
        burst: "Grand Finale: roses on every foe, and all bloom.",
      },
      look: { ramp: RAMPS.petal, accent: "#ffb8d2" },
      stats: { hp: 0.95, attack: 1, speed: 1.02 },
    },
    {
      id: "champion",
      name: "Crimson Champion",
      blurb: "Name a rival. Its red blows can be riposted too. Every point heals you, and three break it.",
      buttons: {
        light: "Four measured thrusts on a slower beat.",
        heavy: "Lunge from twice as far. Blows on your rival hit all near it.",
        evade: "Back steps away. Forward passes through the foe.",
        core: "Name the foe ahead your rival, or riposte.",
        skill: "Challenge: your rival is dragged to you, dazed.",
        burst: "Last Duel: others freeze, beats on the rival score.",
      },
      look: { ramp: RAMPS.crimson, accent: "#ff6a6a" },
      stats: { hp: 1.6, attack: 1.8, speed: 1.03 },
    },
  ],
  techniques: CERISE_TECHNIQUES,
  ascensions: CERISE_ASCENSIONS,
};
