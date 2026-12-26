import { addObject, formRamp, own, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { MoveRun } from "../../../types/moves";
import type { Point } from "../../../types/world";
import { vfx } from "../../../vfx";

interface Scar extends Point {
  left: number;
}

export interface ScarState {
  scars: Scar[];
  scarDrawIn: number;
  reapRun: MoveRun | null;
}

export const freshScars = (): ScarState => ({ scars: [], scarDrawIn: 0, reapRun: null });

const ENDERS: ReadonlySet<string> = new Set(["lift", "crescent", "riftbreaker"]);

const SCAR = { most: 6, seconds: 3, drawEvery: 0.1, half: 13, width: 3 } as const;
const REAP = { ahead: 26, up: 18, radius: 52, power: 1.5, every: 0.045 } as const;

export function leaveScar({ x, y }: Point): void {
  const rank = tech("k_rift_reap");
  if (rank === 0) {
    return;
  }
  const state = own<ScarState>();
  state.scars = [...state.scars, { x, y, left: SCAR.seconds * rank }].slice(-SCAR.most);
}

function drawScar({ x, y }: Scar): void {
  vfx({
    kind: "line",
    x: x - SCAR.half * 0.4,
    y: y + SCAR.half,
    toX: x + SCAR.half * 0.4,
    toY: y - SCAR.half,
    width: SCAR.width,
    ramp: formRamp(),
    life: SCAR.drawEvery * 1.6,
    layer: "back",
  });
}

function reapOne(scar: Scar, x: number, y: number, breaks: number): void {
  const ramp = formRamp();
  vfx({ kind: "line", x: scar.x, y: scar.y, toX: x, toY: y, width: 7, ramp, life: 0.16 });
  vfx({ kind: "book", book: "cross", x, y, ramp, size: REAP.radius * 1.5, life: 0.16, angle: scar.x });
  strikeAround(x, y, REAP.radius, { power: REAP.power, breaks, weight: "light" }, { kind: "core", move: "reap" });
  sfx.shatter(1.4);
}

function reapScars(): void {
  const state = own<ScarState>();
  const waiting = [...state.scars];
  if (!waiting.length) {
    return;
  }
  state.scars = [];
  const x = hero.x + hero.face * REAP.ahead;
  const y = hero.y - REAP.up;
  const breaks = tech("k_rift_reap") > 1 ? 1 : 0;
  let next = 0;
  addObject({
    step(dt) {
      next -= dt;
      if (next > 0) {
        return true;
      }
      next = REAP.every;
      const scar = waiting.shift();
      if (scar) {
        reapOne(scar, x, y, breaks);
      }
      return waiting.length > 0;
    },
  });
}

const enderStrikes = (run: MoveRun): boolean => ENDERS.has(run.id) && run.t >= (run.def.hits?.[0].at ?? 0);

export function tickScars(dt: number): void {
  const state = own<ScarState>();
  if (!state.scars.length) {
    return;
  }
  state.scars = state.scars.map((scar) => ({ ...scar, left: scar.left - dt })).filter((scar) => scar.left > 0);
  state.scarDrawIn -= dt;
  if (state.scarDrawIn <= 0) {
    state.scarDrawIn = SCAR.drawEvery;
    state.scars.forEach(drawScar);
  }
  const run = hero.run;
  if (run && state.reapRun !== run && enderStrikes(run)) {
    state.reapRun = run;
    reapScars();
  }
}
