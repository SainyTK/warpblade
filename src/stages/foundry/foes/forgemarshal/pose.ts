import { bossCharging } from "../../../../game/bossFight";
import type { Enemy } from "../../../../types/enemy";
import { clamp, ease, lerp } from "../../../../utils/math";
import { stuck } from "./anvil";
import { MARSHAL, MARSHAL_LOOK, MARSHAL_MOVE, MARSHAL_REST } from "./constants";
import { marshalMemory } from "./memory";
import { frenzied } from "./timing";

export type Pt = readonly [number, number];

export interface MarshalPose {
  crouch: number;
  bend: number;
  step: number;
  butt: Pt;
  head: Pt;
  twoHands: boolean;
  shield: Pt;
  shieldWide: number;
  shieldLow: boolean;
  heat: number;
  flash: boolean;
  rimFlash: boolean;
  visor: number;
  pool: number;
  chestCrack: boolean;
  frenzy: boolean;
}

interface Grip {
  butt: Pt;
  head: Pt;
}

const SHOULDERED: Grip = { butt: [-1, -17], head: [-15, -37] };
const OVERHEAD: Grip = { butt: [2, -31], head: [-3, -55] };
const FALLING: Grip = { butt: [5, -27], head: [20, -45] };
const LANDED: Grip = { butt: [7, -20], head: [MARSHAL_LOOK.maulReach - 1, -3] };
const BURIED: Grip = { butt: [8, -17], head: [MARSHAL_LOOK.maulReach, MARSHAL_LOOK.sink - 3] };

const SHIELD_REST: Pt = [11, -16];
const SHIELD_LOW: Pt = [12, -13];

const pose: MarshalPose = {
  crouch: 0,
  bend: 0,
  step: 0,
  butt: SHOULDERED.butt,
  head: SHOULDERED.head,
  twoHands: false,
  shield: SHIELD_REST,
  shieldWide: 1,
  shieldLow: false,
  heat: 0,
  flash: false,
  rimFlash: false,
  visor: 4,
  pool: 0,
  chestCrack: false,
  frenzy: false,
};

const mixPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

function hold(g: Grip): void {
  pose.butt = g.butt;
  pose.head = g.head;
}

function grip(a: Grip, b: Grip, k: number): void {
  pose.butt = mixPt(a.butt, b.butt, k);
  pose.head = mixPt(a.head, b.head, k);
}

function rest(e: Enemy): void {
  Object.assign(pose, {
    crouch: 0,
    bend: 0,
    step: 0,
    butt: SHOULDERED.butt,
    head: SHOULDERED.head,
    twoHands: false,
    shield: SHIELD_REST,
    shieldWide: 1,
    shieldLow: false,
    heat: 0,
    flash: false,
    rimFlash: false,
    visor: frenzied(e) ? 5 : 4,
    pool: 0,
    chestCrack: e.phase > 1,
    frenzy: frenzied(e),
  });
}

const blink = (time: number): boolean => Math.floor(time * 16) % 2 === 0;

function windAnvilPose(e: Enemy, time: number): void {
  const memory = marshalMemory(e);
  const wind = memory.wind;
  const u = clamp(e.st / wind);
  const lift = memory.chain > 0 ? 1 : ease.outCubic(clamp(u / 0.6));
  grip(SHOULDERED, OVERHEAD, lift);
  pose.crouch = 2 * lift;
  pose.heat = memory.chain > 0 ? 0.6 + 0.4 * u : u;
  pose.flash = e.st >= wind - MARSHAL.flash && blink(time);
  if (pose.flash) pose.visor = 5;
}

function strikePose(e: Enemy): void {
  const falling = e.st < MARSHAL.strike * 0.4;
  hold(falling ? FALLING : LANDED);
  pose.twoHands = true;
  pose.shieldLow = true;
  pose.shield = SHIELD_LOW;
  pose.crouch = falling ? 1 : 3;
  pose.bend = falling ? 2 : 4;
  pose.heat = 1;
}

function bashPose(e: Enemy, time: number): void {
  if (e.state === "wind") {
    const wind = marshalMemory(e).wind;
    const k = ease.outCubic(clamp(e.st / wind));
    pose.shield = [SHIELD_REST[0] - 3 * k, SHIELD_REST[1]];
    pose.shieldWide = 1 - 0.35 * k;
    pose.bend = -1 * k;
    pose.rimFlash = e.st >= wind - MARSHAL.bashFlash && blink(time);
    return;
  }
  if (e.state === "swipe") {
    const k = ease.outCubic(clamp(e.st / MARSHAL.bashStrike));
    pose.shield = [lerp(SHIELD_REST[0] - 3, SHIELD_REST[0] + 8, k), SHIELD_REST[1] - 1];
    pose.shieldWide = 0.7;
    pose.bend = lerp(-1, 3, k);
    return;
  }
  const k = 1 - ease.outCubic(clamp(e.st / MARSHAL.bashRest));
  pose.shield = [SHIELD_REST[0] + 8 * k, SHIELD_REST[1] - k];
  pose.shieldWide = lerp(1, 0.7, k);
  pose.bend = 3 * k;
}

function stuckPose(e: Enemy, time: number): void {
  hold(BURIED);
  const heave = Math.max(0, Math.sin((time * Math.PI * 2) / MARSHAL_LOOK.heave));
  pose.twoHands = true;
  pose.shieldLow = true;
  pose.shield = SHIELD_LOW;
  pose.crouch = 3 - heave;
  pose.bend = 4;
  pose.heat = 0.7;
  pose.visor = pose.frenzy ? 3 : 2;
  pose.pool = clamp(e.st / 0.2);
}

function wrenchPose(e: Enemy): void {
  const k = clamp(e.st / MARSHAL.wrench);
  if (k < 0.5) grip(BURIED, OVERHEAD, ease.outCubic(k * 2));
  else grip(OVERHEAD, SHOULDERED, ease.outCubic((k - 0.5) * 2));
  pose.crouch = 3 * (1 - k);
  pose.bend = 4 * (1 - k);
  pose.heat = 0.7 * (1 - k);
  pose.pool = 1 - k;
}

function reliftPose(e: Enemy): void {
  const k = ease.outCubic(clamp(e.st / MARSHAL.relift));
  grip(LANDED, OVERHEAD, k);
  pose.twoHands = k < 0.5;
  pose.crouch = 3 - k;
  pose.bend = 4 * (1 - k);
  pose.heat = 0.8;
}

function liftPose(e: Enemy): void {
  const k = ease.outCubic(clamp(e.st / MARSHAL.lift));
  grip(LANDED, SHOULDERED, k);
  pose.twoHands = k < 0.3;
  pose.crouch = 3 * (1 - k);
  pose.bend = 4 * (1 - k);
  pose.heat = 1 - k;
}

function walkPose(e: Enemy, time: number): void {
  const moving = Math.abs(e.vx) > 2;
  const beat = moving ? Math.floor(time * 6) % 4 : 0;
  pose.step = moving ? [1, 0.4, -1, -0.4][beat] : 0;
  pose.crouch = moving && beat % 2 === 0 ? 1 : 0;
  const rear = bossCharging(e);
  if (rear > 0) pose.heat = rear;
}

function recoverPose(e: Enemy, time: number): void {
  if (stuck(e)) stuckPose(e, time);
  else if (e.n === MARSHAL_REST.wrench) wrenchPose(e);
  else if (e.n === MARSHAL_REST.relift) reliftPose(e);
  else if (e.n === MARSHAL_REST.lift) liftPose(e);
  else bashPose(e, time);
}

export function marshalPose(e: Enemy, time: number): MarshalPose {
  rest(e);
  const bash = e.n === MARSHAL_MOVE.bash;
  if (e.state === "wind" && bash) bashPose(e, time);
  else if (e.state === "wind") windAnvilPose(e, time);
  else if (e.state === "swipe" && bash) bashPose(e, time);
  else if (e.state === "swipe") strikePose(e);
  else if (e.state === "recover") recoverPose(e, time);
  else walkPose(e, time);
  return pose;
}
