import { own, tech } from "../../../combat";
import { enemyBox, enemyCenter } from "../../../game/enemies/enemy";
import type { Enemy } from "../../../types/enemy";
import type { Landed } from "../../../types/moves";
import type { SpriteView } from "../../../types/stageView";
import type { Blade, BladeMark } from "./blades";
import { eclipseAt } from "./eclipse";

const MARK_SECONDS = 5;
const REST_SECONDS = 0.9;
const ABOVE = 7;
const SPREAD = 5;
const ITEM_SHEET = "vesper/base";
const FRAMES: Readonly<Record<Blade, string>> = { dusk: "markDusk", dawn: "markDawn" };

interface Marks {
  dusk: number;
  dawn: number;
  /** after an Eclipse the foe takes no marks for a moment */
  rest: number;
}

export interface MarkState {
  marks: Map<Enemy, Marks>;
}

export const freshMarks = (): MarkState => ({ marks: new Map() });

function marksOf(foe: Enemy): Marks {
  const all = own<MarkState>().marks;
  const found = all.get(foe);
  if (found) {
    return found;
  }
  const fresh: Marks = { dusk: 0, dawn: 0, rest: 0 };
  all.set(foe, fresh);
  return fresh;
}

/** a Dusk or a Dawn mark on a foe; with both on it, it bursts as an Eclipse */
export function mark(foe: Enemy, what: BladeMark): void {
  if (foe.hp <= 0) {
    return;
  }
  const marks = marksOf(foe);
  if (marks.rest > 0) {
    return;
  }
  if (what !== "dawn") {
    marks.dusk = MARK_SECONDS;
  }
  if (what !== "dusk") {
    marks.dawn = MARK_SECONDS;
  }
  if (marks.dusk > 0 && marks.dawn > 0) {
    Object.assign(marks, { dusk: 0, dawn: 0, rest: REST_SECONDS });
    spread(eclipseAt(foe));
  }
}

/** with the second rank of the Eclipse technique, every foe an Eclipse catches takes a Dusk mark */
function spread(caught: readonly Landed[]): void {
  if (tech("ve_eclipse") < 2) {
    return;
  }
  for (const hit of caught) {
    if (!hit.killed) {
      mark(hit.foe, "dusk");
    }
  }
}

export function hasMark(foe: Enemy, blade: Blade): boolean {
  return (own<MarkState>().marks.get(foe)?.[blade] ?? 0) > 0;
}

export function tickMarks(dt: number): void {
  const all = own<MarkState>().marks;
  for (const [foe, marks] of all) {
    marks.dusk = Math.max(0, marks.dusk - dt);
    marks.dawn = Math.max(0, marks.dawn - dt);
    marks.rest = Math.max(0, marks.rest - dt);
    if (foe.hp <= 0 || marks.dusk + marks.dawn + marks.rest <= 0) {
      all.delete(foe);
    }
  }
}

function markView(foe: Enemy, blade: Blade, side: number): SpriteView {
  const [cx] = enemyCenter(foe);
  return {
    sheet: ITEM_SHEET,
    frame: FRAMES[blade],
    x: cx + side * SPREAD,
    y: enemyBox(foe)[1] - ABOVE,
    face: 1,
    layer: "front",
  };
}

export function markViews(): SpriteView[] {
  const views: SpriteView[] = [];
  for (const [foe, marks] of own<MarkState>().marks) {
    const both = marks.dusk > 0 && marks.dawn > 0;
    if (marks.dusk > 0) {
      views.push(markView(foe, "dusk", both ? -1 : 0));
    }
    if (marks.dawn > 0) {
      views.push(markView(foe, "dawn", both ? 1 : 0));
    }
  }
  return views;
}
