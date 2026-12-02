import { GROUND } from "../../../../constants/stage";
import { eachStanding, heroSlot } from "../../../../game/coopHooks";
import { createSlash } from "../../../../game/effects/slash";
import { DAY_COLORS } from "../../../../game/enemies/day/colors";
import { besiegingFoe } from "../../../../game/foeTarget";
import { hurtHero } from "../../../../game/hurtHero";
import { game, hero } from "../../../../game/state";
import { boxHit, heroBox } from "../../../../game/world";
import { sfx } from "../../../../services/audio";
import type { Enemy } from "../../../../types/enemy";
import type { Box } from "../../../../types/world";
import { approach } from "../../../../utils/math";
import { TUSK, TUSK_HITS, TUSK_MOVE, TUSK_REST } from "./constants";
import { tuskMemory } from "./memory";
import { hookWindTime } from "./timing";

const HOOK_RAMP = [DAY_COLORS.thornShade, DAY_COLORS.tuskShade, DAY_COLORS.tusk, DAY_COLORS.thornTip];

export function hookReady(e: Enemy): boolean {
  if (besiegingFoe() === e) return false;
  const memory = tuskMemory(e);
  const ahead = (hero.x - e.x) * e.face;
  return (
    e.cd > 0 &&
    !memory.hooked &&
    memory.hookCd <= 0 &&
    ahead > 0 &&
    ahead < TUSK.front + TUSK.hookRange &&
    Math.abs(hero.y - e.y) < TUSK.hookHeight
  );
}

export function startHook(e: Enemy): void {
  const memory = tuskMemory(e);
  memory.hooked = true;
  memory.hookCd = TUSK.hookCooldown;
  memory.struck.clear();
  Object.assign(e, { state: "wind", st: 0, n: TUSK_MOVE.hook, vx: 0 });
}

function hookBox(e: Enemy): Box {
  const near = e.x + e.face * 8;
  const far = e.x + e.face * (8 + TUSK.hookReach);
  return [Math.min(near, far), GROUND - 34, Math.max(near, far), GROUND];
}

export function windHook(e: Enemy, dt: number): void {
  e.vx = approach(e.vx, 0, 400 * dt);
  if (e.st < hookWindTime()) return;
  Object.assign(e, { state: "swipe", st: 0 });
  game.fx.push(
    createSlash(e.x, e.y, e.face, {
      cx: 16,
      cy: -14,
      R: 22,
      sy: 0.75,
      rot: -0.2,
      a0: 1.1,
      a1: -1.9,
      W: 6,
      ramp: HOOK_RAMP,
    }),
  );
  sfx.swingHeavy(0.8);
}

export function swingHook(e: Enemy): void {
  const struck = tuskMemory(e).struck;
  if (e.st <= TUSK.hookLive)
    eachStanding(() => {
      if (struck.has(heroSlot()) || !boxHit(hookBox(e), heroBox())) return;
      struck.add(heroSlot());
      hurtHero(TUSK_HITS.hook * e.power, e.x);
    });
  if (e.st >= TUSK.hookStrike) Object.assign(e, { state: "recover", st: 0, n: TUSK_REST.hook });
}

export function restHook(e: Enemy, dt: number): void {
  e.vx = approach(e.vx, 0, 300 * dt);
  if (e.st < TUSK.hookRest) return;
  Object.assign(e, { state: "walk", st: 0, n: 0, cd: Math.max(e.cd, TUSK.hookAfter) });
}
