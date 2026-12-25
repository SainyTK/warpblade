import { formRamp, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import {
  type FlyingSword,
  leapSword,
  plantSword,
  REST_SECONDS,
  recallSword,
  type SwordCut,
  sendSword,
  swordHand,
} from "./flyingSword";
import { callable, plantedSwords } from "./swords";

const RANGE = 150;
const LONG_FLIGHT = 1.5;
const FLIGHT_PIN = 0.8;
const SEND: SwordCut = { power: 0.7, push: 20 };
const RECALL = { power: 1.4, breaks: 1, half: 9, push: 50 } as const;
const UNLANDED = 0.5;
const REST_GAIN = 0.6;
const SHARP_AFTER = 3;
const LEAP = { reach: 70, power: 0.8, push: 30 } as const;
const HOMING_BURST = { radius: 30, power: 0.8, push: 160 } as const;
const AHEAD = 12;
const FEET = 5;

export const sendRange = (): number => RANGE * (tech("yu_flight") > 0 ? LONG_FLIGHT : 1);

const sendCut = (): SwordCut => (tech("yu_flight") > 1 ? { ...SEND, pin: FLIGHT_PIN } : SEND);

export interface SendLine {
  dx?: number;
  dy?: number;
  range?: number;
  up?: number;
  ahead?: number;
  cut?: Partial<SwordCut>;
}

export function sendOne(line: SendLine = {}): FlyingSword {
  const { dx = hero.face, dy = 0, range = sendRange(), up = 0, ahead = AHEAD, cut = {} } = line;
  const [hx, hy] = swordHand();
  return sendSword(hx + hero.face * ahead, hy - up, dx, dy, range, { ...sendCut(), ...cut });
}

export function plantAt(x: number, y: number): FlyingSword {
  return plantSword(x, y - FEET, SEND);
}

export const plantAtFeet = (): FlyingSword => plantAt(hero.x + hero.face * 8, hero.y);

function burstHome(): void {
  strikeAround(
    hero.x,
    hero.y - 14,
    HOMING_BURST.radius,
    { power: HOMING_BURST.power, push: HOMING_BURST.push },
    {
      kind: "heavy",
      move: "recall",
    },
  );
}

export function recallCut(sword: FlyingSword, power: number): SwordCut {
  const landed = sword.mode === "planted";
  const rested = landed ? Math.min(1, sword.kept / REST_SECONDS) : 0;
  const sharp = tech("yu_fifth") > 1 && landed && sword.kept >= SHARP_AFTER ? 1 : 0;
  return {
    power: RECALL.power * power * (landed ? 1 + REST_GAIN * rested : UNLANDED),
    breaks: (RECALL.breaks + sharp) * (landed ? 1 : UNLANDED),
    half: RECALL.half * (tech("yu_return") > 0 ? 2 : 1),
    push: RECALL.push,
    home: tech("yu_return") > 1 ? burstHome : undefined,
  };
}

export interface RecallWay {
  waitOf?(sword: FlyingSword): number;
  shape?(cut: SwordCut): SwordCut;
}

export function recallAll(power = 1, way: RecallWay = {}): number {
  const swords = callable();
  for (const sword of swords) {
    const cut = recallCut(sword, power);
    recallSword(sword, way.shape?.(cut) ?? cut, way.waitOf?.(sword) ?? 0);
  }
  if (swords.length) {
    sfx.warp();
    vfx({ kind: "ring", x: hero.x, y: hero.y - 18, ramp: formRamp(), radius: 20, life: 0.2, bend: 0.3 });
  }
  return swords.length;
}

export function leapAll(dir: number, reach = LEAP.reach, power = 1): number {
  const swords = plantedSwords();
  for (const sword of swords) {
    const dy = dir === 0 ? reach : 0;
    leapSword(sword, dir * reach, dy, {
      power: LEAP.power * power,
      breaks: 0,
      push: LEAP.push,
    });
  }
  if (swords.length) {
    sfx.swing(1.3);
  }
  return swords.length;
}
