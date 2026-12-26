import { boxFrom, formRamp, own, strike, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import type { HitSpec, Landed, MoveRun } from "../../../../types/moves";
import { vfx } from "../../../../vfx";

export interface WeightState {
  weighty: MoveRun | null;
  weightShock: MoveRun | null;
}

export const freshWeight = (): WeightState => ({ weighty: null, weightShock: null });

const ENDERS: ReadonlySet<string> = new Set(["bash", "cleave"]);
const WEIGHT = { cuts: 3, power: 1.5, breaks: 1 } as const;
const SHOCK = { box: [10, -44, 130, 4], power: 1.4, push: 180, up: 20 } as const;

export function weightBegan(run: MoveRun): void {
  if (ENDERS.has(run.id) && tech("al_weight") > 0 && hero.chain >= WEIGHT.cuts) {
    own<WeightState>().weighty = run;
  }
}

export const weightShape = (spec: HitSpec, run: MoveRun): HitSpec =>
  own<WeightState>().weighty === run
    ? { ...spec, power: spec.power * WEIGHT.power, breaks: (spec.breaks ?? 0) + WEIGHT.breaks }
    : spec;

export function weightLanded(hit: Landed): void {
  const run = hero.run;
  const state = own<WeightState>();
  if (tech("al_weight") < 2 || !run || state.weighty !== run || state.weightShock === run || hit.move !== run.id) {
    return;
  }
  state.weightShock = run;
  const { face } = hero;
  vfx({
    kind: "book",
    book: "crescent",
    x: hero.x + face * 40,
    y: hero.y - SHOCK.up,
    face,
    ramp: formRamp(),
    size: 58,
    life: 0.26,
    vx: face * 320,
  });
  strike(
    boxFrom(hero.x, hero.y, face, [...SHOCK.box]),
    { power: SHOCK.power, breaks: 1, push: SHOCK.push },
    { kind: "core", move: "weight", but: new Set([hit.foe]) },
  );
}
