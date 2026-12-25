import {
  doAt,
  evade,
  finishExecution,
  pressHeavy,
  pressLight,
  type StringSpec,
  slashAt,
  spendBurst,
  start,
} from "../combat";
import type { HeroKit } from "../types/kit";
import type { MoveDef } from "../types/moves";

const STRING: StringSpec = {
  lights: ["cut", "cutBack", "cut"],
  enders: ["heavy"],
  heavy: "heavy",
  airLights: ["cut", "cutBack"],
  airHeavy: "heavy",
};

const cut = (from: number, to: number): MoveDef => ({
  name: "Cut",
  button: "light",
  time: 0.36,
  link: 0.2,
  frames: [{ at: 0, frame: "idle2", squash: [1.1, 0.94] }],
  motion: [{ at: 0.02, until: 0.12, vx: 130, settle: true }],
  hits: [{ at: 0.08, until: 0.12, box: [-4, -36, 40, 2], power: 1.05, push: 45 }],
  cues: [slashAt(0.055, { radius: 32, from, to, width: 13 })],
});

const smash = (button: "heavy" | "core" | "skill" | "burst", power: number): MoveDef => ({
  name: "Smash",
  button,
  time: 0.6,
  cancel: 0.4,
  energy: button === "skill" ? 40 : 0,
  frames: [{ at: 0, frame: "idle1", squash: [0.92, 1.08] }],
  hits: [{ at: 0.24, until: 0.3, box: [-30, -46, 44, 4], power, breaks: 2, push: 130, around: true }],
  cues: [slashAt(0.2, { radius: 40, from: 150, to: -60, width: 19 })],
});

/** a stand-in kit for a hero whose own is not built yet */
export const PLAIN_KIT: HeroKit = {
  moves: {
    cut: cut(110, -50),
    cutBack: cut(-45, 115),
    heavy: smash("heavy", 2.6),
    core: smash("core", 2),
    skill: smash("skill", 3.4),
    burst: smash("burst", 9),
    evade: {
      name: "Evade",
      button: "evade",
      time: 0.27,
      cancel: 0.19,
      gravity: 0,
      always: true,
      safe: [0, 0.2],
      frames: [{ at: 0, frame: "evade", squash: [1.2, 0.86] }],
      motion: [{ at: 0, until: 0.18, vx: 330 }],
    },
    execute: {
      name: "Execution",
      button: "heavy",
      kind: "execute",
      time: 0.6,
      turns: false,
      always: true,
      frames: [{ at: 0, frame: "rise", squash: [0.9, 1.12] }],
      cues: [slashAt(0.24, { radius: 54, from: 170, to: -80, width: 28 }), doAt(0.28, finishExecution)],
    },
  },
  own: () => ({}),
  press(button) {
    switch (button) {
      case "light":
        return pressLight(STRING);
      case "heavy":
        return pressHeavy(STRING);
      case "evade":
        return evade();
      case "burst":
        return spendBurst() && start("burst");
      default:
        return start(button);
    }
  },
  gauge: () => ({ kind: "pips", label: "CORE", value: 0, max: 3 }),
};
