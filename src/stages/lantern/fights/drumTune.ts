import { bothSides, heroSpot, spot } from "../../../game/bossFight/aims";
import { rng } from "../../../game/state";
import type { BossScript, ScriptBeat } from "../../../types/bossFight";
import { type Note, showScore } from "./score";

const DON = { near: 0, far: 170 } as const;
const KA = { half: 25, margin: 28 } as const;

const FIRST_TUNES: readonly (readonly Note[])[] = [
  ["don", "don", "ka"],
  ["don", "ka", "don"],
];
const SECOND_TUNES: readonly (readonly Note[])[] = [
  ["don", "don", "ka", "don"],
  ["ka", "don", "don", "ka"],
  ["don", "ka", "don", "don"],
];
const LAST_TUNES: readonly (readonly Note[])[] = [
  ["don", "don", "ka", "don", "ka"],
  ["ka", "don", "ka", "don", "don"],
  ["don", "ka", "don", "don", "ka"],
];

const TEMPO = [
  { first: 1.1, next: 0.66, hold: 0.12 },
  { first: 1, next: 0.62, hold: 0.1 },
  { first: 0.95, next: 0.56, hold: 0.1 },
] as const;

function tuneOf(phase: number): readonly Note[] {
  return rng.pick(phase === 1 ? FIRST_TUNES : phase === 2 ? SECOND_TUNES : LAST_TUNES);
}

function beatOf(note: Note, wind: number, hold: number, even: boolean): ScriptBeat {
  if (note === "ka") {
    return { wind, hold, poses: ["wind", "swipe"], aim: () => ({ zones: [spot(heroSpot(KA.margin), KA.half)] }) };
  }
  return {
    wind,
    hold,
    poses: even ? ["charge", "shoot"] : ["shoot", "charge"],
    aim: (e) => ({ zones: bothSides(e.x, { ...DON, shape: "low" }) }),
  };
}

export const drumoni: BossScript = {
  every: [6.5, 5],
  matter: "storm",
  roar: "summon",
  hit: 15,
  beats: (phase) => {
    const tune = tuneOf(phase);
    const { first, next, hold } = TEMPO[phase - 1];
    const beats = tune.map((note, i) => beatOf(note, i ? next : first, hold, i % 2 === 0));
    const [opening, ...rest] = beats;
    return [
      {
        ...opening,
        aim: (e) => {
          showScore(e, tune, beats);
          return opening.aim(e);
        },
      },
      ...rest,
    ];
  },
};
