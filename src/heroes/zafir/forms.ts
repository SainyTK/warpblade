import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { ZAFIR_ASCENSIONS, ZAFIR_TECHNIQUES } from "./techniques";

export const ZAFIR_FORMS: HeroForms = {
  base: {
      id: "base",
      name: "Dervish",
      blurb: "Every spin carries you. Change direction to build Momentum, then let it out in a whirl.",
      buttons: {
        light: "A spin the way you hold. In the air it bounces off foes.",
        heavy: "Hold to whirl and steer. Letting go flings what is left.",
        evade: "A cartwheel. Momentum pays for more of them.",
        core: "Vault over the foe ahead and leave a mirage it strikes.",
        skill: "Returning Moon: a scimitar that circles you.",
        burst: "Simoom: you are the eye of the storm.",
      },
      look: { ramp: RAMPS.sand, accent: "#ffc060" },
      stats: { hp: 1, attack: 1, speed: 1 },
    },
  classes: [
    {
      id: "sandcaller",
      name: "Sandcaller",
      blurb: "A whirl leaves a tornado behind. Feed two into each other for a storm.",
      buttons: {
        light: "Spins that feed the storms they pass through.",
        heavy: "Whirl, and leave a tornado that pulls.",
        evade: "A cartwheel that carries a storm along.",
        core: "Vault, and the mirage turns to quicksand.",
        skill: "Sirocco: push every storm forward.",
        burst: "Simoom, and three storms remain.",
      },
      look: { ramp: RAMPS.amber, accent: "#ffb05a" },
      stats: { hp: 1.08, attack: 1, speed: 1 },
    },
    {
      id: "mirage",
      name: "Mirage Dancer",
      blurb: "Every turn leaves a mirage, and all of them repeat your whirl.",
      buttons: {
        light: "Spins. Each change of direction leaves a mirage.",
        heavy: "Whirl, and every mirage whirls with you.",
        evade: "Trade places with the last mirage.",
        core: "Vault, and two mirages split away.",
        skill: "Hall of Mirrors: four mirages at once.",
        burst: "A thousand dancers.",
      },
      look: { ramp: RAMPS.violet, accent: "#b48aff" },
      stats: { hp: 0.9, attack: 1.05, speed: 1.1 },
    },
  ],
  techniques: ZAFIR_TECHNIQUES,
  ascensions: ZAFIR_ASCENSIONS,
};
