import { addObject, formRamp, own, strike, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { SpriteView } from "../../../types/stageView";
import type { Box } from "../../../types/world";
import type { Blade } from "../shared/blades";

const REACH = 130;
const FAR_REACH = 195;
const SECONDS = 0.8;
const HANG_SECONDS = 0.5;
const HANG_EVERY = 0.15;
const HAND = 18;
const RISE: Readonly<Record<Blade, number>> = { dusk: 30, dawn: -12 };
const REACH_BOX = 10;
const BLOW = { power: 1.2, breaks: 0.5, push: 30 } as const;
const SPIN = 1600;
const CATCH_SECONDS = 0.22;
const ITEM_SHEET = "vesper/base";
const FRAMES: Readonly<Record<Blade, string>> = { dusk: "bladeDusk", dawn: "bladeDawn" };

export interface WheelState {
  /** blades still out of her hands */
  wheeling: number;
  /** seconds left of the catch */
  caught: number;
}

export const freshWheel = (): WheelState => ({ wheeling: 0, caught: 0 });

export const bladesOut = (): boolean => own<WheelState>().wheeling > 0;

interface Flight {
  age: number;
  hung: number;
  face: number;
  x: number;
  y: number;
  outward: Set<Enemy>;
  homeward: Set<Enemy>;
  last: Map<Enemy, number>;
}

const reach = (): number => (tech("ve_wheel") > 0 ? FAR_REACH : REACH);
const hangs = (): boolean => tech("ve_wheel") > 1;

function place(flight: Flight, blade: Blade): void {
  const s = Math.min(1, flight.age / SECONDS);
  flight.x = hero.x + flight.face * reach() * Math.sin(Math.PI * s);
  flight.y = hero.y - HAND - RISE[blade] * Math.sin(2 * Math.PI * s);
}

function cut(flight: Flight, blade: Blade): void {
  const once = flight.age < SECONDS / 2 ? flight.outward : flight.homeward;
  const hanging = flight.hung > 0 && flight.hung < HANG_SECONDS;
  const fresh = [...flight.last].filter(([, at]) => flight.age + flight.hung - at < HANG_EVERY).map(([foe]) => foe);
  const box: Box = [flight.x - REACH_BOX, flight.y - REACH_BOX, flight.x + REACH_BOX, flight.y + REACH_BOX];
  const hits = strike(
    box,
    { ...BLOW, tag: blade },
    { kind: "skill", move: "wheel", fromX: hero.x, but: hanging ? new Set(fresh) : once },
  );
  for (const { foe } of hits) {
    once.add(foe);
    flight.last.set(foe, flight.age + flight.hung);
  }
}

function flyBlade(blade: Blade): void {
  const flight: Flight = {
    age: 0,
    hung: 0,
    face: hero.face,
    x: hero.x,
    y: hero.y - HAND,
    outward: new Set(),
    homeward: new Set(),
    last: new Map(),
  };
  addObject({
    tag: "wheel",
    step(dt) {
      const atCross = flight.age >= SECONDS / 2;
      if (atCross && hangs() && flight.hung < HANG_SECONDS) {
        flight.hung += dt;
      } else {
        flight.age += dt;
      }
      place(flight, blade);
      cut(flight, blade);
      if (flight.age < SECONDS) {
        return true;
      }
      const state = own<WheelState>();
      state.wheeling = Math.max(0, state.wheeling - 1);
      if (state.wheeling === 0) {
        state.caught = CATCH_SECONDS;
      }
      return false;
    },
    views: (): SpriteView[] => [
      {
        sheet: ITEM_SHEET,
        frame: FRAMES[blade],
        x: flight.x,
        y: flight.y,
        face: flight.face,
        angle: -(flight.age + flight.hung) * SPIN,
        layer: "front",
        rim: formRamp()[1],
      },
    ],
  });
}

/** both blades fly out, cross at the far end and come back to her hands */
export function throwWheel(): void {
  own<WheelState>().wheeling = 2;
  flyBlade("dusk");
  flyBlade("dawn");
  sfx.swingHeavy(1.2);
}

export function tickWheel(dt: number): void {
  const state = own<WheelState>();
  state.caught = Math.max(0, state.caught - dt);
}
