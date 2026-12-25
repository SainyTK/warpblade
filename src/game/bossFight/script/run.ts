import { holdTell } from "../../../combat/duel";
import { SCRIPT } from "../../../constants/bossScript";
import { GROUND } from "../../../constants/stage";
import { sfx } from "../../../services/audio";
import type { BeatAim, BossScript, ScriptBeat } from "../../../types/bossFight";
import type { Color } from "../../../types/color";
import type { Enemy } from "../../../types/enemy";
import { clamp, lerp } from "../../../utils/math";
import { eachStanding } from "../../coopHooks";
import { kindOf } from "../../enemies/kinds";
import { asFoe } from "../../foeFx";
import { game, hero } from "../../state";
import { dust, shake } from "../../world";
import { gapTo, makeCast, type StrikeCast } from "./cast";
import { flyerRest } from "./opening";
import { createStrike } from "./strike";

export interface ScriptRun {
  script: BossScript;
  light: Color;
  beats: readonly ScriptBeat[];
  at: number;
  t: number;
  aim: BeatAim;
  from: readonly [x: number, y: number];
  cast: StrikeCast;
  leaping: boolean;
  tested: boolean;
  caught: boolean;
}

export type RunEnd = "answered" | "missed";

const landingY = (e: Enemy): number => (kindOf(e.type).flies ? flyerRest : GROUND);

function startBeat(e: Enemy, script: BossScript, beat: ScriptBeat, light: Color): Pick<ScriptRun, "aim" | "cast"> {
  e.face = Math.sign(hero.x - e.x) || e.face;
  Object.assign(e, { state: beat.poses[0], st: 0, n: 0, vx: 0, vy: 0 });
  const aim = beat.aim(e);
  e.face = aim.face ?? e.face;
  const cast = makeCast(aim.zones, {
    wind: beat.wind,
    damage: script.hit * e.power,
    matter: script.matter,
    light,
  });
  holdTell(e, "red", cast.ends);
  asFoe(() => game.fx.push(createStrike(cast)), e);
  sfx.chargeStep(1);
  return { aim, cast };
}

export function startRun(e: Enemy, script: BossScript, phase: number, light: Color): ScriptRun {
  const beats = script.beats(phase);
  return {
    script,
    light,
    beats,
    at: 0,
    t: 0,
    from: [e.x, e.y],
    leaping: false,
    tested: false,
    caught: false,
    ...startBeat(e, script, beats[0], light),
  };
}

function leap(run: ScriptRun, beat: ScriptBeat, e: Enemy): void {
  const { leapTo } = run.aim;
  if (!beat.leap || leapTo === undefined) return;
  const { seconds, height, pose } = beat.leap;
  const u = (run.t - (beat.wind - seconds)) / seconds;
  if (u < 0 || u >= 1) return;
  if (!run.leaping) {
    run.leaping = true;
    run.from = [e.x, e.y];
    Object.assign(e, { state: pose, st: 0 });
    dust(e.x, GROUND, 6);
    sfx.lunge();
  }
  e.x = lerp(run.from[0], leapTo, clamp(u * 1.15));
  e.y = lerp(run.from[1], landingY(e), u) - height * 4 * u * (1 - u);
}

function land(run: ScriptRun, e: Enemy): void {
  if (!run.leaping || run.aim.leapTo === undefined) return;
  run.leaping = false;
  Object.assign(e, { x: run.aim.leapTo, y: landingY(e) });
  dust(e.x - 10, GROUND, 6, -1);
  dust(e.x + 10, GROUND, 6, 1);
  shake(0.3, 3.5);
  sfx.boom();
}

function noteTested(run: ScriptRun, e: Enemy): void {
  eachStanding(() => {
    const near = Math.min(gapTo(run.cast, hero.x), Math.abs(hero.x - e.x));
    if (near <= SCRIPT.testedNear) run.tested = true;
  });
}

function strike(run: ScriptRun, beat: ScriptBeat, e: Enemy): void {
  land(run, e);
  noteTested(run, e);
  run.from = [e.x, e.y];
  Object.assign(e, { state: beat.poses[1], st: 0 });
}

function rush(run: ScriptRun, beat: ScriptBeat, e: Enemy): void {
  const { rushTo } = run.aim;
  const seconds = run.cast.ends - beat.wind;
  if (rushTo === undefined || seconds <= 0 || run.t < beat.wind) return;
  e.x = lerp(run.from[0], rushTo, clamp((run.t - beat.wind) / seconds));
  if (run.t < run.cast.ends) dust(e.x - e.face * 12, GROUND, 1, -e.face);
}

/** plays the script on the boss's body; the outcome once its last beat has passed */
export function stepRun(run: ScriptRun, e: Enemy, dt: number): RunEnd | null {
  const beat = run.beats[run.at];
  const before = run.t;
  run.t += dt;
  e.st += dt;
  e.stun = 0;
  leap(run, beat, e);
  if (before < beat.wind && run.t >= beat.wind) strike(run, beat, e);
  rush(run, beat, e);
  run.caught ||= run.cast.caught;
  if (run.t < run.cast.ends + beat.hold) return null;
  run.at++;
  const next = run.beats[run.at];
  if (!next) return run.tested && !run.caught ? "answered" : "missed";
  Object.assign(run, { t: 0, from: [e.x, e.y], ...startBeat(e, run.script, next, run.light) });
  return null;
}

export function dropRun(run: ScriptRun, e: Enemy): void {
  run.cast.dropped = true;
  if (!kindOf(e.type).flies) e.y = GROUND;
}

/** how far through its wind-up the beat is, 0 once the strike is out */
export function windShare(run: ScriptRun): number {
  const { wind } = run.beats[run.at];
  return run.t < wind ? run.t / wind : 0;
}
