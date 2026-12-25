import { doAt, dustAt, formRamp, ghostAt, slam, start, tech } from "../../../combat";
import { fxRng, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { HitSpec, MoveDef, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { gainOath, OATH, oathHeld, spendOath } from "./oath";

export const JUDGE = { least: 10, pour: 150, most: 100, holdFrom: 0.1, longest: 0.8, landAt: 0.34 } as const;
const SPARKS_PER_SECOND = 16;
const KEPT_SHARE = 0.25;
const CHEST = 18;

/** K held through a bash turns it into the gathering, while Oath pours from the bar into the blow */
export function tickJudgement(dt: number, fast: boolean): void {
  const run = hero.run;
  if (run?.id === "bash" && run.held && run.t >= JUDGE.holdFrom && run.landed === 0 && oathHeld() >= JUDGE.least) {
    start("gather", { n: 0 });
    sfx.chargeStep(1);
    return;
  }
  if (run?.id !== "gather") {
    return;
  }
  const pour = Math.min(oathHeld(), JUDGE.pour * (fast ? 2 : 1) * dt, JUDGE.most - run.n);
  spendOath(pour);
  const before = run.n;
  run.n += pour;
  if (before < OATH.mark && run.n >= OATH.mark) {
    sfx.chargeStep(2);
    vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp: formRamp(), radius: 26, life: 0.2, bend: 0.3 });
  }
  if (fxRng.chance(SPARKS_PER_SECOND * dt)) {
    vfx({
      kind: "sparks",
      x: hero.x + fxRng.range(-14, 14),
      y: hero.y,
      ramp: formRamp(),
      count: 2,
      angle: 90,
      spread: 20,
      speed: 90 + run.n,
      life: 0.3,
      length: 5,
    });
  }
  if (!run.held || run.n >= JUDGE.most || oathHeld() <= 0 || run.t >= JUDGE.longest) {
    start("judgement", { n: run.n });
  }
}

export const judgementShare = (run: MoveRun): number => run.n / JUDGE.most;

/** the smash grows with the Oath poured in; from the mark on it strikes both sides */
export function judgementBlow(spec: HitSpec, run: MoveRun): HitSpec {
  const k = judgementShare(run);
  const wide = run.n >= OATH.mark;
  const reach = 40 + 66 * k;
  return {
    ...spec,
    box: [wide ? -reach : -12, spec.box[1] - 20 * k, reach, spec.box[3]],
    power: 2 + 4.4 * k,
    breaks: 1 + Math.floor(run.n / 25),
    push: 110 + 90 * k,
    around: wide,
    weight: wide ? "crush" : "heavy",
  };
}

function lands(run: MoveRun): void {
  const k = judgementShare(run);
  slam(hero.x + hero.face * 16, hero.y, 44 + 90 * k);
  if (tech("al_judge") > 1) {
    gainOath(run.n * KEPT_SHARE);
  }
  if (run.n >= OATH.mark) {
    vfx({
      kind: "book",
      book: "pillar",
      x: hero.x + hero.face * 16,
      y: hero.y - 40,
      ramp: formRamp(),
      size: 70,
      life: 0.3,
    });
  }
}

export const gatherMove: MoveDef = {
  name: "Judgement",
  button: "heavy",
  time: JUDGE.longest + 0.1,
  cancel: 0.06,
  link: JUDGE.longest + 0.1,
  always: true,
  turns: false,
  frames: [{ at: 0, frame: "judgeA", squash: [1.08, 0.92] }],
};

export const judgementMove = (landed?: (run: MoveRun) => void): MoveDef => ({
  name: "Judgement",
  button: "heavy",
  time: 0.62,
  cancel: 0.48,
  turns: false,
  frames: [
    { at: 0, frame: "judgeB", squash: [0.88, 1.14] },
    { at: JUDGE.landAt, frame: "judgeC", squash: [1.26, 0.8] },
  ],
  motion: [
    { at: 0, until: 0.14, vx: 70, vy: -250 },
    { at: 0.22, until: JUDGE.landAt, vx: 40, vy: 460 },
  ],
  armor: [0, JUDGE.landAt],
  hits: [{ at: JUDGE.landAt, until: JUDGE.landAt + 0.06, box: [-12, -44, 44, 4], power: 2 }],
  cues: [
    ...ghostAt(0.06, 0.16, 0.26),
    doAt(JUDGE.landAt, (run) => {
      lands(run);
      landed?.(run);
    }),
    dustAt(JUDGE.landAt, 10, 16),
  ],
});
