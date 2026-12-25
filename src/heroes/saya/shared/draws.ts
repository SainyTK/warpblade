import { downHeld, own, start } from "../../../combat";
import { hero } from "../../../game/state";
import type { Landed, MoveRun } from "../../../types/moves";
import { drawId, PERFECT_DRAWS } from "./drawMoves";
import { spendFocus, takeReady } from "./focus";
import { beginStance, letGo } from "./stance";
import { tapString } from "./taps";
import type { Glint } from "./timing";

const FREE = 1;
const PAID = 2;
const AIR_DRAWS: ReadonlySet<string> = new Set(["airDraw", "airHasty", "airTired"]);

export interface AirDrawState {
  airDrawn: boolean;
}

export type Taps = readonly [first: string, second: string];

export const freshAirDraw = (): AirDrawState => ({ airDrawn: false });

export const freeDraw = (): boolean => takeReady() || (downHeld() && spendFocus());

export function startFreeDraw(): boolean {
  return start(drawId("perfect", hero.ground), { n: FREE });
}

export function pressDraw(taps: Taps, free = freeDraw): boolean {
  if (free()) {
    return startFreeDraw();
  }
  if (!hero.ground && own<AirDrawState>().airDrawn) {
    return tapString(...taps);
  }
  return beginStance();
}

export function unleashDraw(glint: Glint, taps: Taps): void {
  const grade = letGo(glint);
  if (!grade) {
    return;
  }
  if (grade === "tap") {
    tapString(...taps);
    return;
  }
  start(drawId(grade, hero.ground));
}

export function paidPerfect(hit: Landed): boolean {
  const run = hero.run;
  if (!hit.move || !PERFECT_DRAWS.has(hit.move) || run?.id !== hit.move || run.n !== 0) {
    return false;
  }
  run.n = PAID;
  return true;
}

export const isPerfect = (hit: Landed): boolean => hit.move !== null && PERFECT_DRAWS.has(hit.move);

export function noteAirDraw(run: MoveRun): void {
  if (AIR_DRAWS.has(run.id)) {
    own<AirDrawState>().airDrawn = true;
  }
}

export function clearAirDraw(): void {
  own<AirDrawState>().airDrawn = false;
}
