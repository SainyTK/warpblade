import { bossCharging } from "../../../../game/bossFight";
import { game } from "../../../../game/state";
import type { Enemy } from "../../../../types/enemy";
import { clamp, ease, lerp } from "../../../../utils/math";
import { TUSK, TUSK_LOOK, TUSK_MOVE, TUSK_REST } from "./constants";
import { pawBeat, tangleLeft } from "./gore";
import { tuskMemory } from "./memory";
import { raging, tangled } from "./moves";
import { goreWindTime, hookWindTime } from "./timing";

export type TailMood = "wag" | "stiff" | "stream" | "limp";

export interface TuskPose {
  bob: number;
  pitch: number;
  pivotX: number;
  pivotY: number;
  lean: number;
  stretch: number;
  headX: number;
  headY: number;
  headTilt: number;
  stride: number;
  gallop: boolean;
  frontLift: number;
  paw: number;
  tuskFlash: boolean;
  crackHeat: number;
  crackWide: boolean;
  eyeHot: boolean;
  bristle: number;
  maneShake: number;
  tangle: number;
  tail: TailMood;
  breath: number;
}

const pose: TuskPose = {
  bob: 0,
  pitch: 0,
  pivotX: 0,
  pivotY: 0,
  lean: 0,
  stretch: 0,
  headX: 0,
  headY: 0,
  headTilt: 0,
  stride: 0,
  gallop: false,
  frontLift: 0,
  paw: 0,
  tuskFlash: false,
  crackHeat: 0,
  crackWide: false,
  eyeHot: false,
  bristle: 0,
  maneShake: 0,
  tangle: 0,
  tail: "wag",
  breath: 0,
};

const HIND_PIVOT = [-12, -6] as const;
const FRONT_PIVOT = [18, -2] as const;
const TANGLE_PITCH = 0.2;
const TANGLE_HEAD = 0.42;
const TANGLE_DROP = 3;
const REAR_PITCH = -0.3;

function rest(): void {
  Object.assign(pose, {
    bob: 0,
    pitch: 0,
    pivotX: HIND_PIVOT[0],
    pivotY: HIND_PIVOT[1],
    lean: 0,
    stretch: 0,
    headX: 0,
    headY: 0,
    headTilt: 0,
    stride: 0,
    gallop: false,
    frontLift: 0,
    paw: 0,
    tuskFlash: false,
    crackHeat: 0,
    bristle: 0,
    maneShake: 0,
    tangle: 0,
    tail: "wag",
    breath: 0,
  });
}

function tangleLean(k: number): void {
  pose.pivotX = FRONT_PIVOT[0];
  pose.pivotY = FRONT_PIVOT[1];
  pose.pitch = TANGLE_PITCH * k;
  pose.headTilt = TANGLE_HEAD * k;
  pose.headY = TANGLE_DROP * k;
}

function skidPose(e: Enemy): void {
  const k = clamp(e.st / TUSK.skid);
  pose.pivotX = FRONT_PIVOT[0];
  pose.pivotY = FRONT_PIVOT[1];
  pose.pitch = TANGLE_PITCH * 0.5 * k;
  pose.headTilt = 0.2 + 0.1 * k;
  pose.stride = -2;
  pose.tail = "stream";
}

/** how far a stagger caught mid-skid has bent it into the tangle: 1 for every other tangle */
function snareIn(e: Enemy): number {
  if (e.n !== TUSK_REST.skid) return 1;
  const memory = tuskMemory(e);
  memory.snaredAt ??= game.t;
  return ease.outCubic(clamp((game.t - memory.snaredAt) / TUSK_LOOK.skidSnare));
}

function bendIntoTangle(e: Enemy, k: number): void {
  skidPose(e);
  pose.pitch = lerp(pose.pitch, TANGLE_PITCH, k);
  pose.headTilt = lerp(pose.headTilt, TANGLE_HEAD, k);
  pose.headY = lerp(pose.headY, TANGLE_DROP, k);
  pose.stride = lerp(pose.stride, 0, k);
}

function windGorePose(e: Enemy, time: number): void {
  const memory = tuskMemory(e);
  const wind = goreWindTime(memory.chain);
  const k = clamp(e.st / wind);
  pose.headTilt = 0.2 * ease.outCubic(clamp(k * 3));
  pose.headY = 2 * ease.outCubic(clamp(k * 3));
  pose.bristle = 0.5 + 0.5 * k;
  pose.tail = "stiff";
  pose.tuskFlash = e.st >= wind - TUSK.flash && Math.floor(time * 16) % 2 === 0;
  pose.crackHeat = e.st >= wind - TUSK.flash ? 1 : 0.4 * k;
  if (memory.chain > 0) return;
  for (let i = 0; i < TUSK.paws; i++) {
    const u = (e.st - pawBeat(i, wind)) / 0.16;
    if (u < -0.6 || u > 1) continue;
    const lift = Math.sin((Math.PI * clamp(u + 0.6, 0, 1.6)) / 1.6);
    pose.paw = Math.max(pose.paw, lift);
    pose.lean = -Math.round(lift);
  }
}

function windHookPose(e: Enemy, time: number): void {
  const wind = hookWindTime();
  const k = ease.outCubic(clamp(e.st / wind));
  pose.headX = -2 * k;
  pose.headY = 2 * k;
  pose.headTilt = 0.15 * k;
  pose.bristle = 0.4;
  pose.tuskFlash = e.st >= wind - TUSK.hookFlash && Math.floor(time * 16) % 2 === 0;
}

function swipePose(e: Enemy): void {
  const k = ease.outCubic(clamp(e.st / TUSK.hookStrike));
  pose.headX = lerp(-2, 2, k);
  pose.headY = lerp(2, -2, k);
  pose.headTilt = lerp(0.15, -0.55, k);
  pose.bristle = 0.6;
}

function recoverPose(e: Enemy, time: number): void {
  pose.breath = Math.sin(time * 11) * 0.5;
  if (e.n === TUSK_REST.hook) {
    const k = 1 - clamp(e.st / TUSK.hookRest);
    pose.headTilt = -0.55 * k;
    pose.headY = -2 * k;
    pose.headX = 2 * k;
    return;
  }
  if (e.n === TUSK_REST.blown) {
    const k = 1 - clamp(e.st / TUSK.blown);
    pose.headTilt = -0.2 * k;
    pose.lean = Math.round(-1 * k);
    pose.tail = "stiff";
    return;
  }
  if (tangled(e)) {
    const k = snareIn(e);
    if (k < 1) bendIntoTangle(e, k);
    else tangleLean(1);
    pose.tangle = (e.stun > 0 ? k : clamp(e.st / TUSK_LOOK.snare)) * clamp(tangleLeft(e) / TUSK_LOOK.unsnare);
    pose.tail = "limp";
    pose.maneShake = Math.sin(time * 9) * 0.3;
    pose.headX = Math.sin(time * 5) * 0.4;
    return;
  }
  if (e.n === TUSK_REST.skid) {
    skidPose(e);
    return;
  }
  const k = 1 - clamp(e.st / TUSK.wrench);
  tangleLean(k);
  pose.headTilt += Math.sin(time * 60) * 0.18;
  pose.maneShake = Math.sin(time * 50) * 1.2;
  pose.tail = "wag";
}

function rearPose(k: number, time: number): void {
  const up = ease.outCubic(clamp(k * 2.5));
  pose.pivotX = HIND_PIVOT[0];
  pose.pivotY = HIND_PIVOT[1];
  pose.pitch = REAR_PITCH * up;
  pose.frontLift = up;
  pose.headTilt = -0.25 * up;
  pose.bristle = 1;
  pose.maneShake = Math.sin(time * 44) * 1.4 * up;
  pose.tail = "stiff";
}

function walkPose(e: Enemy, time: number): void {
  const moving = Math.abs(e.vx) > 2;
  const step = moving ? Math.floor(time * 8) % 4 : 0;
  pose.stride = moving ? [1.5, 0.5, -1.5, -0.5][step] : 0;
  pose.bob = moving && step % 2 === 1 ? -0.5 : 0;
  pose.headY = moving ? (step < 2 ? 0 : 1) : 0;
  pose.breath = Math.sin(time * 3.2) * 0.25;
}

export function tuskPose(e: Enemy, time: number): TuskPose {
  rest();
  pose.crackWide = e.phase > 1;
  pose.eyeHot = raging(e);
  if (e.state === "wind" && e.n === TUSK_MOVE.hook) windHookPose(e, time);
  else if (e.state === "wind") windGorePose(e, time);
  else if (e.state === "lunge") {
    pose.gallop = Math.floor(time * 12) % 2 === 0;
    pose.stride = pose.gallop ? 3 : -3;
    pose.bob = pose.gallop ? -1 : 0;
    pose.stretch = 2;
    pose.headTilt = 0.22;
    pose.headY = 2;
    pose.bristle = -0.6;
    pose.tail = "stream";
    pose.crackHeat = 0.6;
  } else if (e.state === "swipe") swipePose(e);
  else if (e.state === "recover") recoverPose(e, time);
  else {
    walkPose(e, time);
    const rear = bossCharging(e);
    if (rear > 0) rearPose(rear, time);
  }
  return pose;
}
