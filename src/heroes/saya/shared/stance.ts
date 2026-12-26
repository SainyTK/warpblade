import { buttonHeld, pressLag, start } from "../../../combat";
import { hero } from "../../../game/state";
import type { MoveRun } from "../../../types/moves";
import { glintFlash } from "./glint";
import { type Glint, type Grade, gradeOf } from "./timing";

const STANCES: ReadonlySet<string> = new Set(["stance", "airStance"]);
const GLINTED = 1;

export const isStance = (run: MoveRun): boolean => STANCES.has(run.id);

export const stanceRun = (): MoveRun | null => (hero.run && isStance(hero.run) ? hero.run : null);

export const beginStance = (): boolean => start(hero.ground ? "stance" : "airStance");

export function letGo(glint: Glint): Grade | null {
  const run = stanceRun();
  return run && !buttonHeld("light") ? gradeOf(run.t, glint, pressLag()) : null;
}

export function tickStance(glint: Glint): void {
  const run = stanceRun();
  if (!run || run.n === GLINTED || run.t < glint.at) {
    return;
  }
  run.n = GLINTED;
  glintFlash(glint.span);
}

export function landStance(): void {
  const run = hero.run;
  if (run?.id !== "airStance") {
    return;
  }
  const { t, n } = run;
  if (start("stance") && hero.run) {
    hero.run.t = t;
    hero.run.n = n;
  }
}

const HOVER_FALL = 45;

export function hoverStance(): void {
  if (hero.run?.id === "airStance" && hero.vy > HOVER_FALL) {
    hero.vy = HOVER_FALL;
  }
}
