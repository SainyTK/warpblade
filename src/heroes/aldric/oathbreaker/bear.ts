import { ascended, cutRun, formRamp, heal, heldDirection, own, start, strikeFoe, tech } from "../../../combat";
import { hero, progress } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { BlowAnswer, FoeBlow } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { stoppable } from "../shared/front";
import { stillHeld } from "../shared/guard";
import { noteBorne, payBack } from "./payback";
import { gainWrath, WRATH, wrathFor } from "./wrath";

const BEAR = "bear";
const DEFY = { window: 0.2, rearm: 0.35, redTaken: 0.3 } as const;
const TAKEN = { gold: 0.45, red: 0.6 } as const;
const RED_WRATH = 1.5;
const PACE = 0.85;
const RECKONING = { power: 1, breaks: 1, push: 80 } as const;
const CHEST = 18;
const EDGE = { below: 1 / 3, heal: 0.2 } as const;

export interface BearState {
  sinceBear: number;
}

export const freshBear = (): BearState => ({ sinceBear: DEFY.rearm });

export const bearing = (): boolean => hero.run?.id === BEAR;

export const bearPace = (): number => (bearing() ? PACE : 1);

export function startBearing(): boolean {
  return start(BEAR, { n: own<BearState>().sinceBear >= DEFY.rearm ? 1 : 0 });
}

export function tickBear(dt: number): void {
  const state = own<BearState>();
  const run = hero.run;
  if (run?.id !== BEAR) {
    state.sinceBear += dt;
    if (!run && hero.ground && stillHeld() && hero.state !== "hurt" && hero.state !== "dead") {
      start(BEAR, { n: 0 });
    }
    return;
  }
  state.sinceBear = 0;
  if (!run.held && run.t > DEFY.window) {
    cutRun();
    hero.state = hero.ground ? "idle" : "air";
    payBack();
    return;
  }
  const dir = heldDirection();
  if (dir) {
    hero.face = dir;
  }
}

function emberFx(red: boolean): void {
  vfx({
    kind: "sparks",
    x: hero.x,
    y: hero.y - CHEST,
    ramp: formRamp(),
    count: red ? 10 : 6,
    angle: 90,
    spread: 120,
    speed: 140,
    gravity: 260,
    life: 0.3,
    length: 4,
  });
  vfx({ kind: "book", book: "flame", x: hero.x, y: hero.y - CHEST, ramp: formRamp(), size: 30, life: 0.2 });
}

function defyDeath(): void {
  const rank = tech("al_ob_edge");
  if (rank === 0 || hero.hp >= progress.stats.hp * EDGE.below) {
    return;
  }
  heal(EDGE.heal);
  vfx({ kind: "book", book: "flame", x: hero.x, y: hero.y - CHEST, ramp: formRamp(), size: 70, life: 0.32 });
  if (rank > 1) {
    gainWrath(WRATH.full);
  }
}

export function meetBear(blow: FoeBlow): BlowAnswer | undefined {
  const run = hero.run;
  if (run?.id !== BEAR) {
    return undefined;
  }
  const defiant = run.n === 1 && run.t <= DEFY.window;
  const red = !stoppable(blow);
  const spite = red && tech("al_ob_spite") > 0 ? 2 : 1;
  const wrath = wrathFor(blow) * (defiant ? 2 : 1) * (red ? RED_WRATH : 1) * spite;
  gainWrath(wrath);
  noteBorne(wrath);
  emberFx(red);
  if (defiant && blow.foe && (!red || tech("al_ob_spite") > 1)) {
    start("defy");
    defyDeath();
    return { kind: "counter" };
  }
  if (defiant && red) {
    return { kind: "soak", share: DEFY.redTaken };
  }
  if (!red && blow.foe && ascended("al_reckoning")) {
    strikeFoe(blow.foe, RECKONING, { kind: "core", move: "reckoning" });
  }
  sfx.hit(true, 0.7);
  return { kind: "soak", share: red ? TAKEN.red : TAKEN.gold };
}
