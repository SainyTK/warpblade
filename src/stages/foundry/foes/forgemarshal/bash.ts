import { GROUND } from "../../../../constants/stage";
import { eachStanding, heroSlot } from "../../../../game/coopHooks";
import { besiegingFoe } from "../../../../game/foeTarget";
import { hurtHero } from "../../../../game/hurtHero";
import { fxRng, hero, particles } from "../../../../game/state";
import { boxHit, heroBox, shake } from "../../../../game/world";
import { sfx } from "../../../../services/audio";
import type { Enemy } from "../../../../types/enemy";
import { PK } from "../../../../types/particle";
import type { Box } from "../../../../types/world";
import { approach } from "../../../../utils/math";
import { FORGE } from "../../colors";
import { MARSHAL, MARSHAL_HITS, MARSHAL_LOOK, MARSHAL_MOVE, MARSHAL_REST } from "./constants";
import { marshalMemory } from "./memory";
import { bashWindTime } from "./timing";

const BRASS_SPARKS = [FORGE.brassGlint, FORGE.brass[3], FORGE.brass[2], FORGE.brass[1]];

export function bashReady(e: Enemy): boolean {
  if (besiegingFoe() === e) return false;
  const memory = marshalMemory(e);
  const ahead = (hero.x - e.x) * e.face;
  return (
    e.cd > 0 &&
    !memory.bashed &&
    memory.bashCd <= 0 &&
    ahead >= 0 &&
    ahead <= MARSHAL.bashRange &&
    Math.abs(hero.y - e.y) < MARSHAL.bashHeight
  );
}

export function startBash(e: Enemy): void {
  const memory = marshalMemory(e);
  memory.bashed = true;
  memory.bashCd = MARSHAL.bashCooldown;
  memory.wind = bashWindTime();
  memory.struck.clear();
  Object.assign(e, { state: "wind", st: 0, n: MARSHAL_MOVE.bash, vx: 0 });
}

function bashBox(e: Enemy): Box {
  const near = e.x + e.face * MARSHAL.bashNear;
  const far = e.x + e.face * (MARSHAL.bashNear + MARSHAL.bashReach);
  return [Math.min(near, far), GROUND - MARSHAL.bashHeight, Math.max(near, far), GROUND];
}

function clang(e: Enemy): void {
  const x = e.x + e.face * 18;
  for (let i = 0; i < MARSHAL_LOOK.bashSparks; i++)
    particles.spawn(PK.SPARK, x, GROUND - 18, e.face * fxRng.range(40, 120), -fxRng.range(20, 90), 0.3, {
      sparks: BRASS_SPARKS,
    });
  shake(0.12, 1.5);
  sfx.block();
}

export function windBash(e: Enemy, dt: number): void {
  e.vx = approach(e.vx, 0, 400 * dt);
  if (e.st < marshalMemory(e).wind) return;
  Object.assign(e, { state: "swipe", st: 0 });
  clang(e);
}

export function swingBash(e: Enemy): void {
  const struck = marshalMemory(e).struck;
  if (e.st <= MARSHAL.bashLive)
    eachStanding(() => {
      if (struck.has(heroSlot()) || !boxHit(bashBox(e), heroBox())) return;
      struck.add(heroSlot());
      hurtHero(MARSHAL_HITS.bash * e.power, e.x);
    });
  if (e.st >= MARSHAL.bashStrike) Object.assign(e, { state: "recover", st: 0, n: MARSHAL_REST.bash });
}

export function restBash(e: Enemy, dt: number): void {
  e.vx = approach(e.vx, 0, 300 * dt);
  if (e.st < MARSHAL.bashRest) return;
  Object.assign(e, { state: "walk", st: 0, n: 0, cd: Math.max(e.cd, MARSHAL.bashAfter) });
}
