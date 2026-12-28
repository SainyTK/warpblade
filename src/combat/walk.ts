import { PACT_POWER } from "../constants/pacts";
import { WALK } from "../constants/walk";
import { stageAirPull } from "../game/adventure";
import { isHeld, peek, take } from "../game/input";
import { hero, progress } from "../game/state";
import { landingAt, moveHeroX, oneWayAt } from "../game/terrain";
import { dust } from "../game/world";
import { sfx } from "../services/audio";
import { hasTrait } from "../store/bonds";
import type { MoveRun } from "../types/moves";
import { approach } from "../utils/math";
import { stepFeet } from "./footwork";
import { form, kit } from "./form";
import { heldDirection } from "./presses";
import { cutRun, mayAct, moveDrives } from "./run";

const AIR_JUMPS = 1;
const LAND_SECONDS = 0.12;
const CARRIED_BRAKE = { floor: 900, air: 260 } as const;

const runSpeed = (): number => WALK.run * progress.stats.move * form().stats.speed * (kit().pace?.() ?? 1);

function jump(): boolean {
  const footed = hero.ground || hero.footing > 0;
  if (!footed && hero.jumps >= AIR_JUMPS + (hasTrait("airStep") ? PACT_POWER.airSteps : 0)) {
    return false;
  }
  cutRun();
  if (!footed) {
    hero.jumps++;
    dust(hero.x, hero.y, 3);
  }
  Object.assign(hero, {
    vy: footed ? -WALK.rise : -WALK.airRise,
    ground: false,
    footing: 0,
    state: "air",
    st: 0,
    airBlows: 0,
    chain: 0,
  });
  sfx.jump();
  return true;
}

function dropThrough(): void {
  if (!hero.ground || !peek("down") || !mayAct("evade")) {
    return;
  }
  const ledge = oneWayAt(hero.x, hero.y);
  if (!ledge) {
    return;
  }
  take("down");
  Object.assign(hero, { ground: false, footing: 0, vy: WALK.dropSpeed, droppedPlatform: ledge, state: "air", st: 0 });
}

export function readJump(): void {
  dropThrough();
  if (!peek("jump") || !mayAct("evade")) {
    return;
  }
  if (jump()) {
    take("jump");
  }
}

function steer(dt: number): void {
  const run: MoveRun | null = hero.run;
  const dir = heldDirection();
  if (run && moveDrives(run)) {
    return;
  }
  if (hero.state === "hurt" || (run && !run.def.steer)) {
    hero.vx = approach(hero.vx, 0, (hero.ground ? CARRIED_BRAKE.floor : CARRIED_BRAKE.air) * dt);
    return;
  }
  if (dir && !run) {
    hero.face = dir;
  }
  const share = run?.def.steer ?? 1;
  const rate = hero.ground ? (dir ? WALK.groundAccel : WALK.groundBrake) : dir ? WALK.airAccel : WALK.airBrake;
  hero.vx = approach(hero.vx, dir * runSpeed() * share, rate * dt);
}

function land(y: number): void {
  const hard = hero.vy > WALK.hardLanding;
  if (hero.vy > WALK.landSoundSpeed) {
    sfx.land();
    dust(hero.x, y, 4);
  }
  Object.assign(hero, { y, vy: 0, ground: true, jumps: 0, airBlows: 0, droppedPlatform: null });
  const run = hero.run;
  if (run?.def.lands) {
    cutRun();
  }
  if (!hero.run && hero.state !== "hurt" && hero.state !== "dead") {
    Object.assign(hero, { state: hard ? "land" : "idle", st: 0 });
  }
  kit().landedOnFloor?.();
}

function gravity(): number {
  const share = (hero.run?.def.gravity ?? 1) * stageAirPull();
  if (hero.vy < 0) {
    return WALK.riseGravity * share;
  }
  const glide = isHeld("jump") && !hero.run ? (kit().glide?.() ?? 1) : 1;
  return WALK.fallGravity * share * glide;
}

function travel(dt: number): void {
  const nextX = hero.x + hero.vx * dt;
  hero.x = moveHeroX(hero.x, hero.y, nextX);
  if (nextX !== hero.x) {
    hero.vx = 0;
  }
  if (hero.ground && landingAt(hero.x, hero.y, hero.y, 0, hero.droppedPlatform) === hero.y && hero.vy >= 0) {
    hero.footing = WALK.footing;
    return;
  }
  hero.ground = false;
  hero.footing = Math.max(0, hero.footing - dt);
  if (!isHeld("jump") && !hero.run && hero.state === "air" && hero.vy < -WALK.release) {
    hero.vy = -WALK.release;
  }
  const g = gravity();
  if (g === 0 && !hero.run?.def.motion?.some((m) => m.vy !== undefined)) {
    hero.vy = 0;
  }
  hero.vy = Math.min(hero.vy + g * dt, WALK.fall);
  const nextY = hero.y + hero.vy * dt;
  const floor = hero.vy >= 0 ? landingAt(hero.x, hero.y, nextY, 0, hero.droppedPlatform) : null;
  if (floor !== null) {
    land(floor);
    return;
  }
  hero.y = Math.max(WALK.ceiling, nextY);
  if (hero.y > nextY) {
    hero.vy = 0;
  }
  if (hero.droppedPlatform && hero.y > hero.droppedPlatform.y + 1) {
    hero.droppedPlatform = null;
  }
}

function nameState(): void {
  if (hero.run || hero.state === "hurt" || hero.state === "dead") {
    return;
  }
  if (!hero.ground) {
    hero.state = "air";
    return;
  }
  if (Math.abs(hero.vx) > 15) {
    hero.state = "run";
    return;
  }
  if (hero.state === "land" && hero.st < LAND_SECONDS) {
    return;
  }
  hero.state = "idle";
}

export function walk(dt: number): void {
  steer(dt);
  const from = hero.x;
  travel(dt);
  nameState();
  stepFeet(dt, (hero.x - from) * hero.face);
}
