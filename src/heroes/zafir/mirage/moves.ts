import { doAt, ghostAt } from "../../../combat";
import type { HitSpec, MoveDef } from "../../../types/moves";
import { DERVISH_CORE, DERVISH_HEAVIES, DERVISH_SPINS } from "../base/moves";
import { dancersCues } from "./dancers";
import { hallOfMirrors } from "./echoes";

const TWIN = { time: 0.03, link: 0.02, power: 0.6, again: 0.05 } as const;

const twinned = (hit: HitSpec): HitSpec => ({
  ...hit,
  power: hit.power * TWIN.power,
  until: (hit.until ?? hit.at) + TWIN.again,
  every: TWIN.again,
});

function twin(move: MoveDef): MoveDef {
  return {
    ...move,
    time: move.time - TWIN.time,
    link: (move.link ?? move.time) - TWIN.link,
    hits: move.hits?.map(twinned),
    cues: [...(move.cues ?? []), ...ghostAt(0.05)],
  };
}

const { moon: _moon, ...CORE } = DERVISH_CORE;

const fling: MoveDef = {
  ...DERVISH_HEAVIES.fling,
  frames: DERVISH_HEAVIES.fling.frames.map((f) => (f.frame === "flingC" ? { ...f, frame: "recoverLow" } : f)),
};

export const MIRAGE_MOVES: Readonly<Record<string, MoveDef>> = {
  ...DERVISH_HEAVIES,
  fling,
  ...CORE,
  spin1: twin(DERVISH_SPINS.spin1),
  spin2: twin(DERVISH_SPINS.spin2),
  spinFar: twin(DERVISH_SPINS.spinFar),
  turn: twin(DERVISH_SPINS.turn),
  airSpin: twin(DERVISH_SPINS.airSpin),
  bounce: DERVISH_SPINS.bounce,
  swap: {
    name: "Swap",
    button: "evade",
    time: 0.24,
    cancel: 0.14,
    gravity: 0.4,
    turns: false,
    always: true,
    safe: [0, 0.18],
    frames: [{ at: 0, frame: "swap", squash: [0.86, 1.14], ghost: true }],
    cues: ghostAt(0, 0.08),
  },
  hall: {
    name: "Hall of Mirrors",
    button: "skill",
    energy: 40,
    time: 0.44,
    cancel: 0.26,
    gravity: 0.3,
    always: true,
    frames: [
      { at: 0, frame: "hallA", squash: [0.92, 1.07] },
      { at: 0.12, frame: "hallB", squash: [1.18, 0.9] },
    ],
    cues: [doAt(0.13, hallOfMirrors)],
  },
  burst: { ...DERVISH_CORE.burst, name: "A Thousand Dancers", cues: dancersCues() },
};
