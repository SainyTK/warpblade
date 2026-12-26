import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { ZAFIR_ASCENSIONS, ZAFIR_TECHNIQUES } from "./techniques";

export const ZAFIR_FORMS: HeroForms = {
  base: {
    id: "base",
    name: "Dervish",
    blurb: "Every spin carries you. Change direction to build Momentum, then spend it in a Whirl.",
    buttons: {
      light: "Spin the way you hold. More than six in a row make you dizzy.",
      heavy: "Tap to kick. Hold to Whirl, and let go to fling.",
      evade: "A cartwheel. Momentum pays for the next ones.",
      core: "Vault over the foe ahead and leave a mirage it strikes.",
      skill: "Returning Moon: a crescent blade circles you.",
      burst: "Simoom: you are the eye of the storm.",
    },
    look: { ramp: RAMPS.sand, accent: "#ffc060" },
    stats: { hp: 1, attack: 1, speed: 1 },
  },
  classes: [
    {
      id: "sandcaller",
      name: "Sandcaller",
      blurb: "Every fling leaves a tornado. Push two together for a great storm.",
      buttons: {
        light: "Heavy spins that feed and push the storms they cross.",
        heavy: "The kick's gust pushes storms. A fling leaves a tornado.",
        evade: "A cartwheel that carries a storm along.",
        core: "Vault. The mirage sinks into quicksand when it ends.",
        skill: "Sirocco: every storm flies ahead.",
        burst: "Simoom, and three storms remain.",
      },
      look: { ramp: RAMPS.amber, accent: "#ffb05a" },
      stats: { hp: 1.08, attack: 1, speed: 1 },
    },
    {
      id: "mirage",
      name: "Mirage Dancer",
      blurb: "Every turn leaves a mirage. Your next K is struck by all of them at once.",
      buttons: {
        light: "Twin spins. Each change of direction leaves a mirage.",
        heavy: "Every mirage kicks, whirls and flings with you.",
        evade: "Trade places with your last mirage.",
        core: "Vault, and two mirages split away for foes to strike.",
        skill: "Hall of Mirrors: four mirages at once.",
        burst: "A Thousand Dancers: a mirage strikes every foe.",
      },
      look: { ramp: RAMPS.violet, accent: "#b48aff" },
      stats: { hp: 0.9, attack: 1.05, speed: 1.1 },
    },
  ],
  techniques: ZAFIR_TECHNIQUES,
  ascensions: ZAFIR_ASCENSIONS,
};
