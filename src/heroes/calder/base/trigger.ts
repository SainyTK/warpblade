import { formRamp, own, pressLag, start, strike, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { Landed, MoveRun } from "../../../types/moves";
import type { Box } from "../../../types/world";
import { vfx } from "../../../vfx";
import { CHEST, muzzleX } from "../shared/aim";
import { fired } from "../shared/fired";
import { loadRounds, roundPower, roundsLeft, takeRound } from "../shared/rounds";
import { muzzleAt, setOffIn } from "../shared/shot";
import { gunshot } from "../shared/sounds";

export interface TriggerState {
  clock: number;
  cutAt: number;
  cutFoe: Enemy | null;
  cutRun: MoveRun | null;
  armedAt: number;
}

export const CUTS: ReadonlySet<string> = new Set(["cut1", "cut2", "cut3", "air1", "air2"]);

const WINDOW = 0.12;
const WIDE_WINDOW = 0.18;
const BLAST = { power: 2, breaks: 1.5, push: 14, behindPush: 110, behind: 52, half: 14 } as const;
const STRIKE_END = 0.17;

export const freshTrigger = (): TriggerState => ({ clock: 0, cutAt: -1, cutFoe: null, cutRun: null, armedAt: -1 });

const triggerWindow = (): number => (tech("ca_trigger") > 0 ? WIDE_WINDOW : WINDOW);

export function windowOpen(): boolean {
  const state = own<TriggerState>();
  return state.cutAt >= 0 && state.clock - state.cutAt - pressLag() <= triggerWindow() && roundsLeft() > 0;
}

function behindBox(x: number, y: number): Box {
  const far = x + hero.face * BLAST.behind;
  return [Math.min(x, far), y - BLAST.half, Math.max(x, far), y + BLAST.half];
}

const TRIGGER_AFTER: Readonly<Record<string, string>> = { cut2: "triggerHigh", cut3: "triggerLow" };

function triggerMove(): string {
  if (!hero.ground) {
    return "triggerAir";
  }
  return TRIGGER_AFTER[hero.run?.id ?? ""] ?? "trigger";
}

function pull(foe: Enemy): void {
  const move = triggerMove();
  const round = takeRound();
  if (!round) {
    return;
  }
  const power = roundPower(round);
  const [x, y] = enemyCenter(foe);
  start(move);
  const ramp = formRamp();
  muzzleAt(muzzleX(26), hero.y - CHEST, hero.face, 0, 34);
  vfx({ kind: "book", book: "burstHeavy", x, y, ramp, size: 40, face: hero.face, life: 0.16 });
  vfx({
    kind: "line",
    x,
    y,
    toX: x + hero.face * BLAST.behind,
    toY: y,
    width: round === "hot" ? 12 : 8,
    ramp,
    life: 0.1,
  });
  vfx({ kind: "ring", x, y, ramp, radius: 24, life: 0.18, bend: 0.4 });
  gunshot(0.8);
  const blow = fired({ power: BLAST.power, breaks: BLAST.breaks, push: BLAST.push });
  const first = strikeFoe(foe, blow, { kind: "core", move: "trigger", power });
  const rest = strike(
    behindBox(x, y),
    { ...blow, push: BLAST.behindPush },
    { kind: "core", move: "trigger", power, but: new Set([foe]) },
  );
  setOffIn(behindBox(x, y));
  if (tech("ca_trigger") > 1 && [first, ...rest].some((hit) => hit?.broke)) {
    loadRounds(1);
  }
}

export function cutLanded(hit: Landed): void {
  const state = own<TriggerState>();
  const run = hero.run;
  if (!run || run.id !== hit.move || state.cutRun === run) {
    return;
  }
  state.cutRun = run;
  state.cutAt = state.clock;
  state.cutFoe = hit.foe;
  const [x, y] = enemyCenter(hit.foe);
  vfx({
    kind: "sparks",
    x: x - hero.face * 6,
    y,
    ramp: formRamp(),
    count: 7,
    face: hero.face,
    angle: 70,
    spread: 120,
    speed: 120,
    life: 0.12,
    length: 3,
  });
  vfx({ kind: "book", book: "burst", x: x - hero.face * 6, y, ramp: formRamp(), size: 16, life: 0.09 });
  if (state.armedAt >= 0 && state.clock - state.armedAt <= triggerWindow()) {
    state.armedAt = -1;
    state.cutAt = -1;
    pull(hit.foe);
  }
}

export function pressTrigger(): boolean {
  const state = own<TriggerState>();
  if (windowOpen() && state.cutFoe && state.cutFoe.hp > 0) {
    state.cutAt = -1;
    pull(state.cutFoe);
    return true;
  }
  const run = hero.run;
  if (run && CUTS.has(run.id) && state.cutRun !== run && run.t <= STRIKE_END) {
    state.armedAt = state.clock;
    return true;
  }
  return false;
}

export function tickTrigger(dt: number, shoot: () => void): void {
  const state = own<TriggerState>();
  state.clock += dt;
  if (state.armedAt >= 0 && state.clock - state.armedAt > triggerWindow()) {
    state.armedAt = -1;
    shoot();
  }
}
