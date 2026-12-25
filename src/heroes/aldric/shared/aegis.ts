import { addObject, doAt, formRamp, own, strikeAround } from "../../../combat";
import { hero, progress } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { BlowAnswer, FoeBlow, MoveDef } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { gainOath, oathFor } from "./oath";

const DOME = { seconds: 2.6, radius: 46, every: 0.22, burst: 120, wide: 220, power: 3, perHp: 8, most: 6 } as const;
const CHEST = 18;

interface Dome {
  left: number;
  pulse: number;
  stored: number;
}

export interface AegisState {
  dome: Dome | null;
}

export const freshAegis = (): AegisState => ({ dome: null });

export const domeUp = (): boolean => own<AegisState>().dome !== null;

function burstDome(stored: number, whole: boolean): void {
  const ramp = formRamp();
  const radius = whole ? DOME.wide : DOME.burst;
  const power = DOME.power + Math.min(DOME.most, (DOME.perHp * stored) / progress.stats.hp);
  strikeAround(
    hero.x,
    hero.y - CHEST,
    radius,
    { power, breaks: 3, push: 220, launch: -160, weight: "crush" },
    { kind: "burst", move: "aegis" },
  );
  vfx({ kind: "impactFrame", life: 0.07 });
  vfx({ kind: "punch", x: hero.x, y: hero.y - CHEST, zoom: 0.1, life: 0.4 });
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp, radius, life: 0.45, bend: 1 });
  vfx({ kind: "book", book: "burstHeavy", x: hero.x, y: hero.y - CHEST, ramp, size: radius * 1.1, life: 0.34 });
  shake(0.4, 5);
  sfx.boom();
}

function pulse(): void {
  vfx({
    kind: "ring",
    x: hero.x,
    y: hero.y - CHEST,
    ramp: formRamp(),
    radius: DOME.radius,
    life: DOME.every + 0.08,
    bend: 0,
  });
}

/** raise the dome: it stops every blow from every side, and bursts with all it stopped when it falls */
export function raiseDome(whole: boolean, fell?: () => void): void {
  const dome: Dome = { left: DOME.seconds, pulse: 0, stored: 0 };
  own<AegisState>().dome = dome;
  addObject({
    step(dt) {
      dome.left -= dt;
      dome.pulse -= dt;
      if (dome.pulse <= 0) {
        dome.pulse = DOME.every;
        pulse();
      }
      if (dome.left > 0) {
        return true;
      }
      own<AegisState>().dome = null;
      burstDome(dome.stored, whole);
      fell?.();
      return false;
    },
  });
  sfx.ultimate(3);
}

export function meetDome(blow: FoeBlow): BlowAnswer | undefined {
  const dome = own<AegisState>().dome;
  if (!dome) {
    return undefined;
  }
  dome.stored += blow.damage;
  gainOath(oathFor(blow));
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp: formRamp(), radius: DOME.radius, life: 0.16, bend: 0.4 });
  sfx.block();
  return { kind: "stop" };
}

export const aegisMove = (whole: boolean, fell?: () => void): MoveDef => ({
  name: "Aegis Dawn",
  button: "burst",
  time: 0.62,
  cancel: 0.5,
  gravity: 0,
  turns: false,
  always: true,
  safe: [0, 0.62],
  frames: [
    { at: 0, frame: "aegisA", squash: [0.9, 1.12] },
    { at: 0.3, frame: "aegisB", squash: [1.2, 0.86] },
  ],
  cues: [
    doAt(0.02, () => {
      vfx({ kind: "hush", life: 0.7, amount: 0.7 });
      vfx({ kind: "speedLines", x: hero.x, y: hero.y - CHEST, life: 0.3, color: formRamp()[1] });
    }),
    doAt(0.3, () => {
      raiseDome(whole, fell);
      vfx({ kind: "book", book: "pillar", x: hero.x, y: hero.y - 40, ramp: formRamp(), size: 90, life: 0.4 });
    }),
  ],
});
