import type { HeroForms } from "../../types/form";
import { RAMPS } from "../../vfx";
import { KAEL_ASCENSIONS, KAEL_TECHNIQUES } from "./techniques";

export const KAEL_FORMS: HeroForms = {
  base: {
    id: "base",
    name: "Warp Knight",
    blurb: "Throw the sword past the crowd, then warp to it and cut down everyone on the line.",
    buttons: {
      light: "Four cuts. While the sword is out, quick crystal palms.",
      heavy: "Ends a string: launch, sweep or break. Alone: a cleave.",
      evade: "Blink through foes.",
      core: "Throw the sword. Again: warp to it. Down: plant it.",
      skill: "Rift Cross: a burst at the sword, wherever it is.",
      burst: "Thousand Blades: warp through every foe on the screen.",
    },
    look: { ramp: RAMPS.crystal, accent: "#7fe3ff" },
    stats: { hp: 1, attack: 1, speed: 1 },
  },
  classes: [
    {
      id: "riftdancer",
      name: "Rift Dancer",
      blurb: "Two swords in the world at once. Every warp leaves a rift that bursts behind you.",
      buttons: {
        light: "Four double cuts with both swords.",
        heavy: "Launch, spin through both sides, or a crossing break.",
        evade: "Blink, and leave a rift where you stood.",
        core: "Throw one sword, then the other, then cross between them.",
        skill: "Rift Cross at every sword in the world.",
        burst: "Thousand Blades, and every cut leaves a rift.",
      },
      look: { ramp: RAMPS.magenta, accent: "#ff7af0" },
      stats: { hp: 0.85, attack: 1.08, speed: 1.08 },
    },
    {
      id: "prism",
      name: "Prism Knight",
      blurb:
        "The sword stays in hand. Cuts lodge prism shards, heavies shatter them, and a held ward turns blows into light.",
      buttons: {
        light: "Three wide cuts that lodge shards.",
        heavy: "Enders shatter every shard near the blow.",
        evade: "A short armoured step.",
        core: "Hold the ward. A gold blow on it fires beams at sharded foes.",
        skill: "Prism Lance: a beam that lodges shards in all it crosses.",
        burst: "Prism Nova: fills every foe with shards and breaks them.",
      },
      look: { ramp: RAMPS.violet, accent: "#b9a2ff" },
      stats: { hp: 1.45, attack: 1.38, speed: 0.94 },
    },
  ],
  techniques: KAEL_TECHNIQUES,
  ascensions: KAEL_ASCENSIONS,
};
