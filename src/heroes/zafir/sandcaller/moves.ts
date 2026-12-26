import { bookAt, doAt, dustAt, slashAt } from "../../../combat";
import type { HitSpec, MoveDef } from "../../../types/moves";
import { DERVISH_CORE, DERVISH_HEAVIES, DERVISH_SPINS } from "../base/moves";
import { simoomCues } from "../shared/simoom";
import { gust, leaveThreeStorms, sirocco } from "./winds";

const HEFT = { time: 0.05, link: 0.04, power: 1.2, reach: 1.15 } as const;

const heavier = (hit: HitSpec): HitSpec => {
  const [x0, y0, x1, y1] = hit.box;
  return { ...hit, power: hit.power * HEFT.power, box: [x0 * HEFT.reach, y0, x1 * HEFT.reach, y1] };
};

function heft(move: MoveDef): MoveDef {
  return {
    ...move,
    time: move.time + HEFT.time,
    link: (move.link ?? move.time) + HEFT.link,
    hits: move.hits?.map(heavier),
    cues: [...(move.cues ?? []), bookAt(0.06, { book: "dust", up: 2, size: 34, life: 0.3, layer: "back" })],
  };
}

const { moon: _moon, ...CORE } = DERVISH_CORE;

export const SANDCALLER_MOVES: Readonly<Record<string, MoveDef>> = {
  ...DERVISH_HEAVIES,
  ...CORE,
  spin1: heft(DERVISH_SPINS.spin1),
  spin2: heft(DERVISH_SPINS.spin2),
  spinFar: heft(DERVISH_SPINS.spinFar),
  turn: heft(DERVISH_SPINS.turn),
  airSpin: heft(DERVISH_SPINS.airSpin),
  bounce: DERVISH_SPINS.bounce,
  kick: {
    ...DERVISH_HEAVIES.kick,
    name: "Gust kick",
    cues: [slashAt(0.09, { radius: 30, from: 160, to: -30, width: 16, squash: 0.7 }), doAt(0.11, gust), dustAt(0.1, 5)],
  },
  sirocco: {
    name: "Sirocco",
    button: "skill",
    energy: 40,
    time: 0.46,
    cancel: 0.26,
    gravity: 0.3,
    always: true,
    frames: [
      { at: 0, frame: "siroccoA", squash: [0.92, 1.07] },
      { at: 0.13, frame: "siroccoB", squash: [1.2, 0.88] },
    ],
    motion: [{ at: 0.12, until: 0.22, vx: 140, settle: true }],
    cues: [doAt(0.14, sirocco), dustAt(0.14, 8, 10)],
  },
  burst: { ...DERVISH_CORE.burst, cues: simoomCues(leaveThreeStorms) },
};
