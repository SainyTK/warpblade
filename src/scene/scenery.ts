import { LOOKS } from "../constants/depth";
import { STAGE_WAVES } from "../constants/waves";
import { currentStage, isAdventure, stageLookShare } from "../game/adventure";
import { guestStage } from "../game/coop/guestStage";
import { currentJourney } from "../game/journey/state";
import { lastRun } from "../game/runEnd";
import { game } from "../game/state";
import { STAGES } from "../stages";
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
  world: WorldLayers | null;
}

const sceneWave = (): number => clamp(game.wave, 1, STAGE_WAVES);

const RUN_END_SCREENS: ReadonlySet<MenuScreen> = new Set<MenuScreen>(["result", "ending"]);

const RESTING_SHARE = 0.4;

function restingScene(): RunScene | null {
  const stage = currentJourney()?.door?.stage;
  return stage ? { era: STAGES[stage].era, share: RESTING_SHARE } : null;
}

function endedScene(): RunScene | null {
  if (menuContext() !== "title") return null;
  if (menuScreen() === "journey") return restingScene();
  return RUN_END_SCREENS.has(menuScreen()) ? (lastRun()?.scene ?? null) : null;
}

const usesArena = (): boolean => !endedScene() && !guestStage() && (menuContext() === "title" || !isAdventure());

function stageLook(): RunScene | null {
  const ended = endedScene();
  if (ended) return ended;
  const told = guestStage();
  if (told) return told.scene;
  const stage = currentStage();
  return stage ? { era: stage.era, share: stageLookShare() } : null;
}

const LAST_LOOK = LOOKS.from.length - 1;

const lookStep = (share: number): number => (LOOKS.from.filter((from) => share >= from).length - 1) / LAST_LOOK;

const stageMood = (era: RunScene["era"], k: number, arena: boolean): Mood => ({
  key: `${era}:${k}:${arena}`,
  def: SCENES[era],
  k,
  arena,
});

function moodFor(wave: number, arena: boolean): Mood {
  const look = arena ? null : stageLook();
  if (look) {
    return stageMood(look.era, lookStep(look.share), arena);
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

const plan = (mood: Mood): Building => ({
  ...mood,
  steps: buildWorld(mood.def, mood.k, mood.arena),
  wait: LOOKS.stepEvery,
  world: null,
});

function build(from: Building, every: number): void {
  from.wait--;
  if (from.world || from.wait > 0) return;
  from.wait = every;
  const step = from.steps.next();
  if (step.done) from.world = step.value;
}

function nextLook(now: Mood): Mood | null {
  const look = now.arena ? null : stageLook();
  const at = Math.round(now.k * LAST_LOOK) + 1;
  return look && at <= LAST_LOOK ? stageMood(look.era, at / LAST_LOOK, now.arena) : null;
}

export function prepareScenery(): void {
  const next = current && nextLook(current);
  if (!next) return;
  if (building?.key !== next.key) building = plan(next);
  build(building, LOOKS.aheadEvery);
}

function refresh(arena: boolean): void {
  const next = moodFor(sceneWave(), arena);
  if (current?.key === next.key) return;
  if (building?.key === next.key) {
    build(building, LOOKS.stepEvery);
    if (building.world) show(next, building.world);
    return;
  }
  if (current && sameScene(current, next)) building = plan(next);
  else show(next, finish(buildWorld(next.def, next.k, arena)));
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

/** change the look when the wave asks for it, and run the dissolve */
export function turnLook(dt: number): void {
  refresh(usesArena());
  fade = Math.min(1, fade + dt / LOOKS.dissolve);
  if (fade >= 1) previous = null;
}

/** one step of the scenery: its look, then the era's own motion */
export function updateScenery(dt: number): void {
  turnLook(dt);
  const c = shown();
  c.def.update?.(dt, c.k, c.arena);
}
