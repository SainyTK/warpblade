import { GROUND } from "../../../constants/stage";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { FoeAttack, FoeCue, PaintedFoe } from "../../../types/foeMoves";
import type { Box } from "../../../types/world";
import { approach, clamp } from "../../../utils/math";
import { waveScale } from "../../../utils/progression";
import { clampStageX } from "../../adventure";
import { eachStanding, heroSlot } from "../../coopHooks";
import { hurtHero } from "../../hurtHero";
import { game, hero, rng } from "../../state";
import { boxHit, dust, heroBox } from "../../world";
import { turnToHero } from "../facing";
import { type Acting, actingOf, dropAttack, takeAttack } from "./acting";
import { chooseAttack } from "./choose";
import { onFeet, roam } from "./gait";

const EDGE = 10;
const STOP = 420;
const FALL = 900;
const FLYER = { top: 20, floor: 10, drag: 3 } as const;
const HEAVY_WIND = 0.7;
const USUAL_REST = 0.6;
const HERO_CHEST = 18;

export const restOf = (foe: PaintedFoe): "walk" | "drift" => (foe.gait.style === "float" ? "drift" : "walk");

function begin(e: Enemy, attack: FoeAttack): void {
  takeAttack(e, attack);
  Object.assign(e, { state: "wind", st: 0 });
  sfx.swing(attack.wind > HEAVY_WIND ? 0.6 : 0.85);
}

function playCues(e: Enemy, cues: readonly FoeCue[] | undefined, played: number): number {
  let next = played;
  while (cues && next < cues.length && e.st >= cues[next].at) {
    cues[next].play(e);
    next++;
  }
  return next;
}

function windUp(e: Enemy, act: Acting, dt: number): void {
  const { attack } = act;
  if (attack.tracks) {
    turnToHero(e, dt);
  }
  e.vx = approach(e.vx, e.face * (attack.lean ?? 0), STOP * dt);
  e.vy = approach(e.vy, 0, STOP * dt);
  act.warned = playCues(e, attack.warns, act.warned);
  if (e.st < attack.wind) {
    return;
  }
  Object.assign(e, { state: "swipe", st: 0, vx: 0 });
  act.from = [e.x, e.y];
  act.to = clampStageX(hero.x + e.face * (attack.leap?.ahead ?? 0), EDGE);
  sfx.lunge();
}

const worldBox = (e: Enemy, [x0, y0, x1, y1]: Box): Box =>
  e.face > 0 ? [e.x + x0, e.y + y0, e.x + x1, e.y + y1] : [e.x - x1, e.y + y0, e.x - x0, e.y + y1];

function land(e: Enemy, act: Acting): void {
  act.attack.strikes?.forEach((strike, i) => {
    if (e.st < strike.from || e.st > strike.to) {
      return;
    }
    eachStanding(() => {
      const met = act.met[i];
      if (met.has(heroSlot()) || !boxHit(worldBox(e, strike.box), heroBox())) {
        return;
      }
      met.add(heroSlot());
      hurtHero(strike.hit * e.power, e.x);
    });
  });
}

function pushBody(e: Enemy, act: Acting, dt: number): void {
  const pushes = act.attack.pushes ?? [];
  const live = pushes.find((p) => e.st >= p.from && e.st < p.to);
  if (!live) {
    e.vx = approach(e.vx, 0, FALL * dt);
    return;
  }
  if (live.home === undefined) {
    e.vx = e.face * (live.vx ?? 0);
    e.vy = live.vy ?? e.vy;
    return;
  }
  if (e.st - dt <= live.from) {
    const dx = hero.x - e.x;
    const dy = hero.y - HERO_CHEST - e.y;
    const far = Math.hypot(dx, dy) || 1;
    Object.assign(e, { vx: (dx / far) * live.home, vy: (dy / far) * live.home });
  }
}

function leapBody(e: Enemy, act: Acting): boolean {
  const { leap } = act.attack;
  if (!leap) {
    return false;
  }
  const u = clamp(e.st / leap.until);
  const landed = u >= 1;
  e.vx = 0;
  e.x = act.from[0] + (act.to - act.from[0]) * u;
  e.y = act.from[1] + (GROUND - act.from[1]) * u - leap.height * 4 * u * (1 - u);
  if (landed && act.from[1] !== Number.POSITIVE_INFINITY) {
    act.from = [e.x, Number.POSITIVE_INFINITY];
    dust(e.x - 6, GROUND, 4, -1);
    dust(e.x + 6, GROUND, 4, 1);
  }
  if (landed) {
    e.y = GROUND;
  }
  return true;
}

function strikeOut(foe: PaintedFoe, e: Enemy, act: Acting, dt: number): void {
  if (!leapBody(e, act)) {
    pushBody(e, act, dt);
  }
  act.cued = playCues(e, act.attack.cues, act.cued);
  land(e, act);
  if (e.st < act.attack.lasts) {
    return;
  }
  const next = foe.attacks.find((attack) => attack.id === act.attack.then);
  if (next) {
    begin(e, next);
    return;
  }
  Object.assign(e, { state: "recover", st: 0 });
}

function settle(foe: PaintedFoe, e: Enemy, dt: number): void {
  const attack = actingOf(e)?.attack;
  e.vx = approach(e.vx, 0, STOP * dt);
  e.vy = approach(e.vy, 0, STOP * dt);
  if (e.st < (attack?.rest ?? USUAL_REST)) {
    return;
  }
  const [least, most] = attack?.cool ?? [1, 2];
  const pace = e.rank === "minion" ? waveScale(game.wave).cooldown : 1;
  Object.assign(e, { state: restOf(foe), st: 0, cd: rng.range(least, most) * pace, side: rng.chance(0.5) ? 1 : -1 });
}

function place(foe: PaintedFoe, e: Enemy, dt: number): void {
  e.x = clampStageX(e.x + e.vx * dt, EDGE);
  if (foe.gait.style === "float") {
    e.y = clamp(e.y + e.vy * dt, FLYER.top, GROUND - FLYER.floor);
    return;
  }
  const leaping = e.state === "swipe" && actingOf(e)?.attack.leap;
  if (leaping || (foe.gait.style === "hop" && e.state === "walk")) {
    return;
  }
  if (e.y < GROUND || e.vy < 0) {
    e.vy += FALL * dt;
    e.y = Math.min(GROUND, e.y + e.vy * dt);
  }
  if (e.y >= GROUND) {
    Object.assign(e, { y: GROUND, vy: 0 });
  }
}

export function stepPaintedFoe(foe: PaintedFoe, e: Enemy, dt: number): void {
  const act = actingOf(e);
  if (e.state === "wind" && act) {
    windUp(e, act, dt);
  } else if (e.state === "swipe" && act) {
    strikeOut(foe, e, act, dt);
  } else if (e.state === restOf(foe)) {
    roam(e, foe.gait, dt);
    const attack = onFeet(e, foe.gait) ? chooseAttack(e, foe.attacks) : null;
    if (attack) {
      begin(e, attack);
    }
  } else {
    settle(foe, e, dt);
  }
  if (e.state === restOf(foe)) {
    dropAttack(e);
  }
  place(foe, e, dt);
  foe.always?.(e, dt);
}
