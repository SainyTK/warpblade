import {
  ascended,
  boxFrom,
  cutRun,
  formRamp,
  own,
  refuseCore,
  start,
  strike,
  strikeAround,
  tech,
} from "../../../combat";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { BlowAnswer, FoeBlow, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { refract } from "./light";
import { fullSet, lodge } from "./shards";
import { leaveWard } from "./standingWard";

export interface WardState {
  ward: number;
}

export const WARD = { full: 100, least: 12, drain: 24, shortest: 0.14, mend: 15, back: 38 } as const;
const BASTION_PACE = 0.45;
const BASTION_SOAK = 0.5;
const FLAWLESS = { within: 0.2, reach: 84, power: 0.8 } as const;
const PUSH = { least: 0.3, longest: 1.5, power: 1.1, more: 2.4, push: 260, shards: 2 } as const;
const PUSH_BOX = [0, -46, 74, 4] as const;

export const freshWard = (): WardState => ({ ward: WARD.full });

export const warding = (): boolean => hero.run?.id === "ward";

export const wardPace = (): number => (warding() ? (tech("k_prism_bastion") > 0 ? BASTION_PACE : 0) : 1);

export function pressWard(): boolean {
  if (own<WardState>().ward < WARD.least) {
    refuseCore();
    return true;
  }
  return start("ward");
}

function pushOut(run: MoveRun): void {
  if (tech("k_prism_push") === 0) {
    return;
  }
  const share = Math.min(1, run.t / PUSH.longest);
  const x = hero.x + hero.face * 36;
  const y = hero.y - 20;
  const ramp = formRamp();
  const size = 60 + 50 * share;
  vfx({ kind: "book", book: "shards", x, y, face: hero.face, ramp, size, life: 0.28, vx: hero.face * 160 });
  vfx({ kind: "book", book: "crescent", x, y, face: hero.face, ramp, size, life: 0.24, vx: hero.face * 240 });
  const hits = strike(
    boxFrom(hero.x, hero.y, hero.face, [...PUSH_BOX]),
    { power: PUSH.power + PUSH.more * share, breaks: share < 1 ? 1 : 2, push: PUSH.push },
    { kind: "core", move: "push" },
  );
  if (tech("k_prism_push") > 1) {
    for (const { foe } of hits) {
      lodge(foe, PUSH.shards);
    }
  }
  shake(0.14, 2);
  sfx.shatter(1);
}

function dropWard(run: MoveRun): void {
  cutRun();
  hero.state = hero.ground ? "idle" : "air";
  if (tech("k_prism_push") > 0 && run.t >= PUSH.least) {
    start("push");
    pushOut(run);
  }
  if (ascended("k_standing")) {
    leaveWard();
  }
}

export function tickWard(dt: number): void {
  const state = own<WardState>();
  const run = hero.run;
  if (!run || !warding()) {
    state.ward = Math.min(WARD.full, state.ward + WARD.mend * dt);
    return;
  }
  state.ward -= WARD.drain * dt;
  if (state.ward <= 0 || (!run.held && run.t > WARD.shortest)) {
    state.ward = Math.max(0, state.ward);
    dropWard(run);
  }
}

const inFront = (blow: FoeBlow): boolean => Math.sign(blow.fromX - hero.x) !== -hero.face;

function sparkle(foe: FoeBlow["foe"]): void {
  if (foe) {
    lodge(foe, fullSet());
  }
  const x = hero.x;
  const y = hero.y - 18;
  vfx({ kind: "ring", x, y, ramp: formRamp(), radius: FLAWLESS.reach, life: 0.3, bend: 0.8 });
  const hits = strikeAround(x, y, FLAWLESS.reach, { power: FLAWLESS.power }, { kind: "core", move: "flawless" });
  for (const hit of hits) {
    lodge(hit.foe, fullSet());
  }
}

export function wardMeets(blow: FoeBlow): BlowAnswer {
  if (!warding() || !inFront(blow)) {
    return null;
  }
  const flawless = tech("k_prism_flawless") > 0 && (hero.run?.t ?? 1) <= FLAWLESS.within;
  if (blow.red && !flawless) {
    return tech("k_prism_bastion") > 1 ? { kind: "soak", share: BASTION_SOAK } : null;
  }
  const state = own<WardState>();
  state.ward = Math.min(WARD.full, state.ward + WARD.back);
  refract(blow.foe);
  if (flawless && tech("k_prism_flawless") > 1) {
    sparkle(blow.foe);
  }
  const held = hero.run;
  start("refract");
  if (held) {
    pushOut(held);
  }
  return { kind: "counter" };
}
