import { isHeld } from "../game/input";
import { hero } from "../game/state";
import { sfx } from "../services/audio";
import type { Button, HitSpec, MoveDef, MoveRun } from "../types/moves";
import { aftershock } from "./aftershock";
import { kit } from "./form";
import { deny, giveEnergy } from "./meters";
import { heldDirection } from "./presses";
import { useMove } from "./rank";
import { throwBlow } from "./strike";
import { foeAhead } from "./touch";

const FREE_AFTER_BLOW = 0.07;
const LIGHT_SWING_PITCH = 1;
const STEP_ROOM = 15;

export interface StartOptions {
  power?: number;
  n?: number;
  /** face this way whatever is held */
  face?: number;
}

const lastBlowAt = (def: MoveDef): number => (def.hits ?? []).reduce((last, h) => Math.max(last, h.until ?? h.at), 0);

export const freeFrom = (def: MoveDef): number =>
  def.cancel ?? (def.hits?.length ? lastBlowAt(def) + FREE_AFTER_BLOW : def.time);

const linkFrom = (def: MoveDef): number => def.link ?? freeFrom(def);

/** the hero may act on this button now: free, or far enough into the current move */
export function mayAct(button: Button): boolean {
  if (hero.state === "hurt" || hero.state === "dead") {
    return false;
  }
  const run = hero.run;
  if (!run) {
    return true;
  }
  if (button === "evade" && run.def.button === "light") {
    return true;
  }
  const from = button === run.def.button ? linkFrom(run.def) : Math.min(linkFrom(run.def), freeFrom(run.def));
  return run.t >= from;
}

export function cutRun(): void {
  const run = hero.run;
  hero.run = null;
  if (run) {
    aftershock(run);
    kit().ended?.(run, run.t < run.def.time);
  }
}

const fits = (def: MoveDef): boolean => !def.needs || (def.needs === "floor") === hero.ground;

/** begin a move of the kit's; false when it cannot be paid for or needs other footing */
export function start(id: string, options: StartOptions = {}): boolean {
  const def = kit().moves[id];
  return def !== undefined && startMove(id, def, options);
}

/** begin a move every hero shares */
export function startMove(id: string, def: MoveDef, options: StartOptions = {}): boolean {
  if (!fits(def)) {
    return false;
  }
  if (def.energy && hero.energy < def.energy) {
    deny("energy");
    return false;
  }
  cutRun();
  const dir = heldDirection();
  if (options.face) {
    hero.face = options.face;
  } else if (def.turns !== false && dir) {
    hero.face = dir;
  }
  if (def.energy) {
    giveEnergy(-def.energy);
  }
  const run: MoveRun = {
    id,
    def,
    t: 0,
    struck: new Set(),
    landed: 0,
    fresh: useMove(id, def),
    held: isHeld(def.button),
    heldFor: 0,
    n: options.n ?? 0,
    power: options.power ?? 1,
  };
  hero.run = run;
  hero.state = "act";
  hero.st = 0;
  if (def.hits?.length) {
    if (def.button === "light") {
      sfx.swing(LIGHT_SWING_PITCH);
    } else {
      sfx.swingHeavy();
    }
  }
  kit().began?.(run);
  return true;
}

const strikeTimes = new WeakMap<MoveRun, Map<HitSpec, Map<object, number>>>();

function timesOf(run: MoveRun, spec: HitSpec): Map<object, number> {
  let bySpec = strikeTimes.get(run);
  if (!bySpec) {
    bySpec = new Map();
    strikeTimes.set(run, bySpec);
  }
  let times = bySpec.get(spec);
  if (!times) {
    times = new Map();
    bySpec.set(spec, times);
  }
  return times;
}

function playHits(run: MoveRun, before: number): void {
  for (const spec of run.def.hits ?? []) {
    const until = spec.until ?? spec.at;
    if (run.t < spec.at || before > until) {
      continue;
    }
    const times = timesOf(run, spec);
    throwBlow(spec, run, (foe) => {
      const last = times.get(foe);
      const ready = last === undefined || (spec.every !== undefined && run.t - last >= spec.every);
      if (ready) {
        times.set(foe, run.t);
      }
      return ready;
    });
    if (hero.run !== run) {
      return;
    }
  }
}

/** a cut steps up to the foe it is aimed at, not past it */
const stoppedByFoe = (def: MoveDef): boolean =>
  !def.through && (def.button === "light" || def.button === "heavy") && foeAhead(STEP_ROOM);

function playMotion(run: MoveRun): void {
  for (const m of run.def.motion ?? []) {
    if (run.t < m.at || run.t > m.until) {
      continue;
    }
    const left = m.settle ? 1 - (run.t - m.at) / (m.until - m.at) : 1;
    if (m.vx !== undefined) {
      hero.vx = m.vx > 0 && stoppedByFoe(run.def) ? 0 : hero.face * m.vx * left;
    }
    if (m.vy !== undefined) {
      hero.vy = m.vy * left;
      if (m.vy < 0) {
        hero.ground = false;
      }
    }
  }
}

/** the move carries the hero right now, so the walk leaves the speed alone */
export function moveDrives(run: MoveRun): boolean {
  return (run.def.motion ?? []).some((m) => m.vx !== undefined && run.t >= m.at && run.t <= m.until);
}

export function stepRun(dt: number): void {
  const run = hero.run;
  if (!run) {
    return;
  }
  const before = run.t;
  const step = dt * (kit().haste?.() ?? 1);
  run.t += step;
  run.held = run.held && isHeld(run.def.button);
  if (run.held) {
    run.heldFor += step;
  }
  playMotion(run);
  for (const cue of run.def.cues ?? []) {
    if (cue.at >= before && cue.at < run.t) {
      cue.play(run);
      if (hero.run !== run) {
        return;
      }
    }
  }
  playHits(run, before);
  if (hero.run === run && run.t >= run.def.time) {
    hero.run = null;
    hero.state = hero.ground ? "idle" : "air";
    aftershock(run);
    kit().ended?.(run, false);
  }
}
