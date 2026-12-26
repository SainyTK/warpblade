import { clampStageX } from "../../../game/adventure";
import { spot } from "../../../game/bossFight/aims";
import { hero, rng } from "../../../game/state";
import type { BossScript, ScriptBeat } from "../../../types/bossFight";
import { type ThrownBone, throwBone } from "./thrownBone";

const EDGE = 24;
const GAP = 66;
const FALL = { half: 13, beat: 0.24 } as const;
const PAWS = 25;
const SPRING = { seconds: 0.4, height: 44, pose: "leap" } as const;
const SIDES = [-2, -1, 0, 1, 2] as const;

function pickSpots(count: number): number[] {
  const around = SIDES.filter((side) => {
    const x = hero.x + side * GAP;
    return clampStageX(x, EDGE) === x;
  });
  const near = rng.shuffle([...around]).slice(0, count);
  return near.map((side) => hero.x + side * GAP);
}

const toss = (bones: ThrownBone[], count: number, wind: number): ScriptBeat => ({
  wind,
  hold: 0.12,
  poses: ["summon", "volley"],
  aim: (e) => {
    const spots = pickSpots(count);
    bones.push(...spots.map((x, i) => throwBone(e, x, i, wind + i * FALL.beat)));
    return { zones: spots.map((x, i) => ({ ...spot(x, FALL.half), delay: i * FALL.beat })) };
  },
});

const fetch = (bones: ThrownBone[], order: number, wind: number): ScriptBeat => ({
  wind,
  hold: 0.1,
  poses: ["charge", "lunge"],
  leap: SPRING,
  aim: (e) => {
    const bone = bones[order];
    const x = bone?.x ?? e.x;
    if (bone) {
      bone.takenIn = wind;
    }
    return { leapTo: x, face: Math.sign(x - e.x) || e.face, zones: [spot(x, PAWS)] };
  },
});

const ROUNDS = {
  1: { bones: 2, toss: 1, first: 0.75, next: 0.65 },
  2: { bones: 3, toss: 0.95, first: 0.68, next: 0.58 },
  3: { bones: 4, toss: 0.85, first: 0.62, next: 0.54 },
} as const;

/** throws its bones up and pounces on each in turn: remember where they fell, and in what order */
export const boneFetcher: BossScript = {
  every: [6.5, 5],
  matter: "rift",
  roar: "summon",
  hit: 16,
  beats: (phase) => {
    const round = ROUNDS[phase === 1 ? 1 : phase === 2 ? 2 : 3];
    const bones: ThrownBone[] = [];
    const pounces = Array.from({ length: round.bones }, (_, i) => fetch(bones, i, i ? round.next : round.first));
    return [toss(bones, round.bones, round.toss), ...pounces];
  },
};
