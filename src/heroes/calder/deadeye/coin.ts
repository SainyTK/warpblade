import { addObject, formRamp, objectsTagged, own, tech } from "../../../combat";
import { game, hero } from "../../../game/state";
import { surfaceBelow } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { SpriteView } from "../../../types/stageView";
import { vfx } from "../../../vfx";
import { chestY } from "../shared/aim";
import { SHOOTABLE, type Shootable } from "../shared/shot";
import { ricochet } from "./ricochet";

const TOSS = { ahead: 22, up: 24, vx: 30, vy: -150 } as const;
const GRAVITY = 380;
const FLOATY = 220;
const MOST_SECONDS = 2;
const SPIN = 14;
const MOST_COINS = 3;
const REACH = 9;
const OUT_OF_REACH = -20;
const CATCH_AFTER = 0.2;
const GUN_LINE = 15;
const GLINT_EVERY = 0.06;
const JUGGLE = { most: 4, harder: 0.25 } as const;
const BREATH = { sight: 190, slow: 0.2 } as const;

export interface JuggleState {
  juggled: number;
}

export const freshJuggle = (): JuggleState => ({ juggled: 0 });

export const coinsUp = (): number => objectsTagged(SHOOTABLE).length;

function jugglePower(): number {
  if (tech("ca_de_juggle") < 2) {
    return 1;
  }
  return 1 + JUGGLE.harder * Math.min(JUGGLE.most, own<JuggleState>().juggled);
}

export function holdBreath(): void {
  if (coinsUp() === 0) {
    return;
  }
  for (const e of game.enemies) {
    if (e.hp > 0 && Math.abs(e.x - hero.x) < BREATH.sight) {
      e.chill = Math.max(e.chill, BREATH.slow);
    }
  }
}

function glintAt(x: number, y: number): void {
  vfx({ kind: "sparks", x, y, ramp: formRamp(), count: 3, spread: 360, speed: 40, life: 0.1, length: 2 });
}

export function tossCoin(): void {
  if (coinsUp() >= MOST_COINS) {
    return;
  }
  const face = hero.face;
  const gravity = tech("ca_de_coin") > 0 ? FLOATY : GRAVITY;
  let vy: number = TOSS.vy;
  let age = 0;
  let done = false;
  const floor = surfaceBelow(hero.x, hero.y - 2);
  let glint = 0;
  const glinting = (): boolean => vy > 0 && Math.abs(coin.y - chestY()) <= GUN_LINE;
  const coin: Shootable = {
    tag: SHOOTABLE,
    x: hero.x + face * TOSS.ahead,
    y: hero.y - TOSS.up,
    reach: REACH,
    cuts: false,
    shot(x, y) {
      if (done) {
        return;
      }
      vfx({ kind: "ring", x, y, ramp: formRamp(), radius: 14, life: 0.16, bend: 0.3 });
      ricochet(x, y, { power: jugglePower(), offCoin: true });
      if (tech("ca_de_juggle") > 0 && glinting()) {
        own<JuggleState>().juggled++;
        vy = TOSS.vy;
        age = 0;
        coin.reach = OUT_OF_REACH;
        return;
      }
      done = true;
      own<JuggleState>().juggled = 0;
    },
    step(dt) {
      if (done) {
        return false;
      }
      age += dt;
      coin.reach = age < CATCH_AFTER ? coin.reach : REACH;
      vy += gravity * dt;
      coin.x += face * TOSS.vx * dt;
      coin.y += vy * dt;
      glint -= dt;
      if (glinting() && glint <= 0) {
        glint = GLINT_EVERY;
        glintAt(coin.x, coin.y);
      }
      if ((vy > 0 && coin.y >= floor) || age >= MOST_SECONDS) {
        own<JuggleState>().juggled = 0;
        return false;
      }
      return true;
    },
    views: (): SpriteView[] => [
      {
        sheet: "calder/deadeye",
        frame: "coin",
        x: coin.x,
        y: coin.y,
        face,
        scaleX: Math.abs(Math.cos(age * SPIN)) * 0.8 + 0.2,
        layer: "front",
        rim: formRamp()[1],
      },
    ],
  };
  sfx.coin();
  addObject(coin);
}
