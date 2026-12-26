import { formRamp, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { leapSword, plantSword, recallSword, sendSword, swordHand } from "./flyingSword";
import { swordMight, swordSize } from "./greatSword";
import { callable, plantedSwords } from "./swords";
import { type FlyingSword, REST_SECONDS, type SwordCut } from "./swordTypes";

const RANGE = 150;
const LONG_FLIGHT = 1.5;
const FLIGHT_PIN = 0.8;
const SEND: SwordCut = { power: 0.7, push: 20 };
const RECALL = { power: 1.4, breaks: 1, half: 9, push: 50 } as const;
const UNLANDED = 0.5;
const REST_GAIN = 0.6;
const SHARP_AFTER = 3;
const LEAP = { reach: 70, power: 0.8, push: 30 } as const;
const LEAP_FAR = { reach: 2, power: 1.5 } as const;
const CHIME = { seconds: 0.18, power: 2 } as const;
const WIDER = 2.2;
const HOMING_BURST = { radius: 30, power: 0.8, push: 160 } as const;
const AHEAD = 12;
const FEET = 5;

export const sendRange = (): number => RANGE * (tech("yu_flight") > 0 ? LONG_FLIGHT : 1);

function great(cut: SwordCut, size: number): SwordCut {
  return size > 1 ? { ...cut, power: cut.power * swordMight(), half: (cut.half ?? RECALL.half) * WIDER } : cut;
}

const sendCut = (): SwordCut => ({
  ...SEND,
  pin: tech("yu_flight") > 1 ? FLIGHT_PIN : undefined,
  nails: tech("yu_im_nail") > 0,
});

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
  const size = swordSize();
  return sendSword(hx + hero.face * ahead, hy - up, dx, dy, range, great({ ...sendCut(), ...cut }, size), size);
}

export function plantAt(x: number, y: number, size = 1): FlyingSword {
  return plantSword(x, y - FEET, SEND, size);
}

export const plantAtFeet = (): FlyingSword => plantAt(hero.x + hero.face * 8, hero.y, swordSize());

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

const onChime = (sword: FlyingSword): boolean =>
  sword.mode === "planted" && sword.kept >= REST_SECONDS && sword.kept <= REST_SECONDS + CHIME.seconds;

function chimeCut(sword: FlyingSword, cut: SwordCut): SwordCut {
  const rank = tech("yu_im_chime");
  if (rank === 0 || !onChime(sword)) {
    return cut;
  }
  vfx({ kind: "ring", x: sword.x, y: sword.y, ramp: formRamp(), radius: 26, life: 0.24, bend: 0.5 });
  sfx.chime(9);
  return { ...cut, power: cut.power * CHIME.power, breaks: (cut.breaks ?? 0) + (rank > 1 ? 1 : 0) };
}

export function recallCut(sword: FlyingSword, power: number): SwordCut {
  const landed = sword.mode === "planted";
  const rested = landed ? Math.min(1, sword.kept / REST_SECONDS) : 0;
  const sharp = tech("yu_fifth") > 1 && landed && sword.kept >= SHARP_AFTER ? 1 : 0;
  const cut: SwordCut = {
    power: RECALL.power * power * (landed ? 1 + REST_GAIN * rested : UNLANDED),
    breaks: (RECALL.breaks + sharp) * (landed ? 1 : UNLANDED),
    half: RECALL.half * (tech("yu_return") > 0 ? 2 : 1),
    push: RECALL.push,
    home: tech("yu_return") > 1 ? burstHome : undefined,
  };
  return great(chimeCut(sword, cut), sword.size);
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

export function leapAll(dir: number): number {
  const swords = plantedSwords();
  const far = tech("yu_im_leap") > 0 ? LEAP_FAR : { reach: 1, power: 1 };
  const reach = LEAP.reach * far.reach;
  for (const sword of swords) {
    const dy = dir === 0 ? reach : 0;
    const cut = { power: LEAP.power * far.power, breaks: 0, push: LEAP.push, rested: tech("yu_im_leap") > 1 };
    leapSword(sword, dir * reach, dy, great(cut, sword.size));
  }
  if (swords.length) {
    sfx.swing(1.3);
  }
  return swords.length;
}
