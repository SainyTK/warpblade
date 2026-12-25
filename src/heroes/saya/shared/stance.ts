import { buttonHeld, pressLag, start } from "../../../combat";
import { hero } from "../../../game/state";
import type { MoveRun } from "../../../types/moves";
import { glintFlash } from "./glint";
import { type Glint, type Grade, gradeOf } from "./timing";

const STANCES: ReadonlySet<string> = new Set(["stance", "airStance"]);
const GLINTED = 1;

export const stanceRun = (): MoveRun | null => (hero.run && STANCES.has(hero.run.id) ? hero.run : null);

export const beginStance = (): boolean => start(hero.ground ? "stance" : "airStance");

/** J is up in the stance: how the draw comes out; null while it is held or outside the stance */
export function letGo(glint: Glint): Grade | null {
  const run = stanceRun();
  return run && !buttonHeld("light") ? gradeOf(run.t, glint, pressLag()) : null;
}

/** the glint shows once per stance */
export function tickStance(glint: Glint): void {
  const run = stanceRun();
  if (!run || run.n === GLINTED || run.t < glint.at) {
    return;
  }
  run.n = GLINTED;
  glintFlash(glint.span);
}

/** landing in the air stance keeps the charge in the floor stance */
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

/** the air stance sinks slowly */
export function hoverStance(): void {
  if (hero.run?.id === "airStance" && hero.vy > HOVER_FALL) {
    hero.vy = HOVER_FALL;
  }
}
