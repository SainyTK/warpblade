import { FH, FN, FW } from "../constants/stage";
import { STAGE_WAVES } from "../constants/waves";
import { bayerAt } from "../engine/frame";
import { currentStage, isAdventure, stageLookShare } from "../game/adventure";
import { lastRun } from "../game/runEnd";
import { game } from "../game/state";
import type { MenuScreen } from "../types/menu";
import type { RunScene } from "../types/run";
import { menuContext, menuScreen } from "../ui/menu/menuState";
import { eraOf, eraProgress } from "../utils/eras";
import { clamp } from "../utils/math";
import { buildBackground } from "./background";
import { SCENES } from "./eras";
import type { SceneDef } from "./eras/sceneDef";

/** seconds for one scene to dissolve into the next */
const DISSOLVE = 2.4;

interface Look {
  key: string;
  def: SceneDef;
  k: number;
  arena: boolean;
  bg: Uint32Array;
  /** the layer of each art pixel of bg */
  layers: Uint8Array;
  bodiless: Uint32Array | null;
}

/** the wave whose look the stage wears: the one being fought, or during the lull the one about to come */
export function sceneWave(): number {
  const wave = game.lull === "fight" ? game.wave : game.wave + 1;
  return clamp(wave, 1, STAGE_WAVES);
}

const RUN_END_SCREENS: ReadonlySet<MenuScreen> = new Set<MenuScreen>(["result", "ending"]);

const endedScene = (): RunScene | null =>
  menuContext() === "title" && RUN_END_SCREENS.has(menuScreen()) ? (lastRun().scene ?? null) : null;

const usesArena = (): boolean => !endedScene() && (menuContext() === "title" || !isAdventure());

function stageLook(): RunScene | null {
  const ended = endedScene();
  if (ended) return ended;
  const stage = currentStage();
  return stage ? { era: stage.era, share: stageLookShare() } : null;
}

function lookFor(wave: number, arena: boolean): Omit<Look, "bg" | "layers" | "bodiless"> {
  const look = arena ? null : stageLook();
  if (look) {
    const k = look.share;
    return { key: `${look.era}:${k}:${arena}`, def: SCENES[look.era], k, arena };
  }
  const era = eraOf(wave);
  const k = eraProgress(wave);
  return { key: `${era.id}:${k}:${arena}`, def: SCENES[era.id], k, arena };
}

let current: Look | null = null;
let previous: Uint32Array | null = null;
let fade = 1;
const mixed = new Uint32Array(FN);
const listeners: (() => void)[] = [];

/** call back when the look changes, to repaint whatever is drawn from it outside the game, such as the backdrop */
export function onSceneChange(fn: () => void): void {
  listeners.push(fn);
}

/** the scene being shown now */
export function scene(): Pick<Look, "def" | "k" | "arena"> {
  const { def, k, arena } = layout();
  return { def, k, arena };
}

/** the finished static picture of the scene being shown, at full detail, with the layer of each art pixel */
export function scenePlate(): { plate: Uint32Array; layers: Uint8Array; bodiless: Uint32Array } {
  const c = layout();
  c.bodiless ??= buildBackground(c.def, c.k, c.arena, false).plate;
  return { plate: c.bg, layers: c.layers, bodiless: c.bodiless };
}

/** rebuild the background when the wave's look differs from the one shown, and start the dissolve */
function refresh(arena: boolean): void {
  const next = lookFor(sceneWave(), arena);
  if (current && current.key === next.key) return;
  previous = current?.arena === arena ? dissolved(current).slice() : null;
  const built = buildBackground(next.def, next.k, arena);
  current = { ...next, bg: built.plate, layers: built.layers, bodiless: null };
  fade = previous ? 0 : 1;
  for (const fn of listeners) fn();
}

/** one step of the scenery: change the look when the wave asks for it, run the dissolve and the era's own motion */
export function updateScenery(dt: number): void {
  refresh(usesArena());
  fade = Math.min(1, fade + dt / DISSOLVE);
  const c = current as Look;
  c.def.update?.(dt, c.k, c.arena);
}

/** the static picture this frame: during a dissolve, the old one breaks up into the new in a Bayer pattern */
export function sceneBackground(): Uint32Array {
  return dissolved(layout());
}

function layout(): Look {
  const arena = usesArena();
  if (current?.arena !== arena) refresh(arena);
  return current as Look;
}

function dissolved(c: Look): Uint32Array {
  if (fade >= 1 || !previous) return c.bg;
  for (let y = 0, i = 0; y < FH; y++)
    for (let x = 0; x < FW; x++, i++) mixed[i] = fade > bayerAt(x, y) ? c.bg[i] : previous[i];
  return mixed;
}
