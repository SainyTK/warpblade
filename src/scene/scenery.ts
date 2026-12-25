import { LOOKS } from "../constants/depth";
import { STAGE_WAVES } from "../constants/waves";
import { currentStage, isAdventure, stageLookShare } from "../game/adventure";
import { lastRun } from "../game/runEnd";
import { game } from "../game/state";
import type { MenuScreen } from "../types/menu";
import type { RunScene } from "../types/run";
import type { WorldLayers } from "../types/worldLayers";
import { menuContext, menuScreen } from "../ui/menu/menuState";
import { eraOf, eraProgress } from "../utils/eras";
import { clamp } from "../utils/math";
import { SCENES } from "./eras";
import type { SceneDef } from "./eras/sceneDef";
import { buildWorld } from "./world";

interface Mood {
  key: string;
  def: SceneDef;
  k: number;
  arena: boolean;
}

interface Look extends Mood {
  world: WorldLayers;
}

interface Building extends Mood {
  steps: Generator<void, WorldLayers>;
  wait: number;
}

/** the wave whose look the stage wears: the one being fought, or during the lull the one about to come */
export function sceneWave(): number {
  const wave = game.lull === "fight" ? game.wave : game.wave + 1;
  return clamp(wave, 1, STAGE_WAVES);
}

const RUN_END_SCREENS: ReadonlySet<MenuScreen> = new Set<MenuScreen>(["result", "ending"]);

const endedScene = (): RunScene | null =>
  menuContext() === "title" && RUN_END_SCREENS.has(menuScreen()) ? (lastRun()?.scene ?? null) : null;

const usesArena = (): boolean => !endedScene() && (menuContext() === "title" || !isAdventure());

function stageLook(): RunScene | null {
  const ended = endedScene();
  if (ended) return ended;
  const stage = currentStage();
  return stage ? { era: stage.era, share: stageLookShare() } : null;
}

const lookStep = (share: number): number =>
  (LOOKS.from.filter((from) => share >= from).length - 1) / (LOOKS.from.length - 1);

function moodFor(wave: number, arena: boolean): Mood {
  const look = arena ? null : stageLook();
  if (look) {
    const k = lookStep(look.share);
    return { key: `${look.era}:${k}:${arena}`, def: SCENES[look.era], k, arena };
  }
  const era = eraOf(wave);
  const k = eraProgress(wave);
  return { key: `${era.id}:${k}:${arena}`, def: SCENES[era.id], k, arena };
}

let current: Look | null = null;
let previous: Look | null = null;
let building: Building | null = null;
let fade = 1;
const listeners: (() => void)[] = [];

/** call back when the look changes, to repaint whatever is drawn from it outside the game, such as the backdrop */
export function onSceneChange(fn: () => void): void {
  listeners.push(fn);
}

const sameScene = (a: Mood, b: Mood): boolean => a.def === b.def && a.arena === b.arena;

function show(mood: Mood, world: WorldLayers): void {
  previous = current && sameScene(current, mood) ? current : null;
  current = { ...mood, world };
  building = null;
  fade = previous ? 0 : 1;
  for (const fn of listeners) fn();
}

function finish(steps: Generator<void, WorldLayers>): WorldLayers {
  let step = steps.next();
  while (!step.done) step = steps.next();
  return step.value;
}

function build(from: Building): void {
  from.wait--;
  if (from.wait > 0) return;
  from.wait = LOOKS.stepEvery;
  const step = from.steps.next();
  if (step.done) show(from, step.value);
}

function refresh(arena: boolean): void {
  const next = moodFor(sceneWave(), arena);
  if (current?.key === next.key) {
    building = null;
    return;
  }
  if (building?.key === next.key) {
    build(building);
    return;
  }
  const steps = buildWorld(next.def, next.k, arena);
  if (current && sameScene(current, next)) building = { ...next, steps, wait: LOOKS.stepEvery };
  else show(next, finish(steps));
}

function shown(): Look {
  const arena = usesArena();
  if (current?.arena !== arena) refresh(arena);
  return current as Look;
}

/** the scene being shown now */
export function scene(): Mood {
  return shown();
}

export interface ShownWorld {
  world: WorldLayers;
  /** the look dissolving away, or none */
  leaving: WorldLayers | null;
  fade: number;
}

const view: ShownWorld = {
  world: { strips: [], front: null, plate: new Uint32Array(), layers: new Uint8Array() },
  leaving: null,
  fade: 1,
};

/** the layers this frame: during a dissolve, the old look breaks up into the new in a Bayer pattern */
export function shownWorld(): ShownWorld {
  view.world = shown().world;
  view.leaving = fade < 1 && previous ? previous.world : null;
  view.fade = fade;
  return view;
}

/** one step of the scenery: change the look when the wave asks for it, run the dissolve and the era's own motion */
export function updateScenery(dt: number): void {
  refresh(usesArena());
  fade = Math.min(1, fade + dt / LOOKS.dissolve);
  if (fade >= 1) previous = null;
  const c = shown();
  c.def.update?.(dt, c.k, c.arena);
}
