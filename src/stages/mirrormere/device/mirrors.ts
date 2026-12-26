import { addDevice, stageStrike } from "../../../game/devices";
import { lowerWard, raiseWard } from "../../../game/shotWards";
import { fxRng, lights, particles } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { DeviceBlow } from "../../../types/device";
import { PK } from "../../../types/particle";
import type { Box } from "../../../types/world";
import { SILVER } from "../colors";
import { type Caught, throwBack } from "./returned";
import { MIRROR, MIRROR_PLACES, type StandingMirror } from "./standingMirror";

const FLASH = { reach: 74, tall: 50, power: 2.6, breaks: 2, push: 170, launch: -120 } as const;
const SPARKS = 16;
const NOTHING = -1;
const GLOW_FADE = 3;

let mirrors: StandingMirror[] = [];
let lower: (() => void)[] = [];
let caught: Caught[] = [];

export const standingMirrors = (): readonly StandingMirror[] => mirrors;

const boxOf = (m: StandingMirror): Box => [m.x - MIRROR.half, m.y - MIRROR.tall, m.x + MIRROR.half, m.y];

function flash(m: StandingMirror): void {
  const far = m.x + m.face * FLASH.reach;
  stageStrike([Math.min(m.x, far), m.y - FLASH.tall, Math.max(m.x, far), m.y], FLASH, m.x);
  for (let i = 0; i < SPARKS; i++) {
    particles.spawn(
      PK.SPARK,
      m.x + m.face * 6,
      m.y - fxRng.range(8, MIRROR.tall),
      m.face * fxRng.range(60, 240),
      fxRng.range(-50, 30),
      fxRng.range(0.2, 0.45),
      { sparks: [SILVER[4], SILVER[3], SILVER[2]] },
    );
  }
  lights.add(m.x + m.face * 24, m.y - 24, 70, SILVER[3], 0.9, 0.3);
  shake(0.12, 1.6);
}

function turn(m: StandingMirror, blow: DeviceBlow): void {
  Object.assign(m, { state: "turned", t: 0, face: blow.face, caught: 0 });
  flash(m);
  sfx.chime(4);
  sfx.shatter(1.6);
}

function guard(m: StandingMirror): () => void {
  const ward = {
    at: () => ({ x: m.x + m.face * 4, y: m.y - MIRROR.tall / 2 }),
    get radius() {
      return m.state === "turned" ? MIRROR.reach : NOTHING;
    },
    broke(_x: number, y: number) {
      m.caught = 1;
      caught.push({ x: m.x + m.face * 8, y, face: m.face });
    },
  };
  raiseWard(ward);
  return () => lowerWard(ward);
}

export function resetMirrors(): void {
  for (const drop of lower) {
    drop();
  }
  caught = [];
  mirrors = MIRROR_PLACES.map(({ x, y }) => ({ x, y, state: "ready", t: 0, face: 1, caught: 0 }));
  lower = mirrors.map(guard);
  for (const m of mirrors) {
    addDevice({ box: () => boxOf(m), ready: () => m.state === "ready", struck: (blow) => turn(m, blow) });
  }
}

export function updateMirrors(dt: number): void {
  for (const shot of caught) {
    throwBack(shot);
  }
  caught = [];
  for (const m of mirrors) {
    m.t += dt;
    m.caught = Math.max(0, m.caught - dt * GLOW_FADE);
    if (m.state === "turned" && m.t >= MIRROR.holds) {
      Object.assign(m, { state: "spent", t: 0 });
    } else if (m.state === "spent" && m.t >= MIRROR.rests) {
      Object.assign(m, { state: "ready", t: 0 });
      sfx.chime(2);
    }
  }
}
