import {
  addObject,
  boxFrom,
  formRamp,
  type HeroObject,
  own,
  refuseCore,
  strike,
  strikeFoe,
  tech,
} from "../../../combat";
import { character, hero } from "../../../game/state";
import { safeHeroDestination } from "../../../game/terrain";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { HitSpec, Landed, MoveDef } from "../../../types/moves";
import type { SpriteView } from "../../../types/stageView";
import { hex } from "../../../utils/color";
import { sheetId } from "../../../utils/forms";
import { RAMPS, vfx } from "../../../vfx";
import type { BladeMark } from "./blades";
import { frameAt } from "./frameAt";
import { foesOnLine } from "./line";

const SHADOW_SECONDS = 6;
const LONG_SHADOW_SECONDS = 9;
const SWAP_COST = 2;
const REST_SECONDS = 0.8;
const POWER = 0.8;
const LINE = { power: 1.8, breaks: 1, push: 70, half: 13 } as const;
const CHEST = 17;
const TINT = hex("#120a26");
const FADE_SECONDS = 0.4;
const SHELTER = 0.3;

/** one move the shadow plays where it stands, and what its blows mark */
export interface ShadowStep {
  def: MoveDef;
  mark: BladeMark;
}

interface Shadow extends HeroObject {
  x: number;
  y: number;
  face: number;
  life: number;
  dance: ShadowStep[];
  t: number;
  struck: Map<HitSpec, Set<Enemy>>;
}

export interface ShadowState {
  shadow: Shadow | null;
  shadowRest: number;
}

export const freshShadow = (): ShadowState => ({ shadow: null, shadowRest: 0 });

export const shadowOut = (): boolean => own<ShadowState>().shadow !== null;

const lifeOf = (): number => (tech("ve_shadow") > 0 ? LONG_SHADOW_SECONDS : SHADOW_SECONDS);

function strikeFrom(shadow: Shadow, step: ShadowStep, before: number): void {
  for (const spec of step.def.hits ?? []) {
    const until = spec.until ?? spec.at;
    if (shadow.t < spec.at || before > until) {
      continue;
    }
    const struck = shadow.struck.get(spec) ?? new Set<Enemy>();
    shadow.struck.set(spec, struck);
    const { at, box, pull, ...rest } = spec;
    const hits = strike(
      boxFrom(shadow.x, shadow.y, shadow.face, box),
      { ...rest, power: spec.power * POWER, breaks: spec.breaks ?? 0, tag: step.mark },
      { kind: "core", move: "shadow", fromX: shadow.x, but: struck },
    );
    for (const hit of hits) {
      struck.add(hit.foe);
    }
  }
}

function turnToHero(shadow: Shadow): void {
  shadow.face = Math.sign(hero.x - shadow.x) || shadow.face;
}

function stepShadow(shadow: Shadow, dt: number): boolean {
  if (own<ShadowState>().shadow !== shadow) {
    return false;
  }
  shadow.life -= dt;
  const step = shadow.dance[0];
  if (step) {
    const before = shadow.t;
    shadow.t += dt;
    strikeFrom(shadow, step, before);
    if (shadow.t >= step.def.time) {
      shadow.dance.shift();
      shadow.t = 0;
      shadow.struck.clear();
      turnToHero(shadow);
    }
  }
  if (shadow.life > 0) {
    return true;
  }
  const state = own<ShadowState>();
  state.shadow = null;
  state.shadowRest = REST_SECONDS;
  return false;
}

function shadowView(shadow: Shadow): SpriteView {
  const step = shadow.dance[0];
  const frame = step ? frameAt(step.def.frames, shadow.t) : null;
  return {
    sheet: sheetId(character, hero.form),
    frame: frame?.frame ?? "idle1",
    angle: frame?.angle,
    x: shadow.x,
    y: shadow.y,
    face: shadow.face,
    layer: "back",
    tint: TINT,
    tintAmount: 0.82,
    alpha: 0.78,
    rim: formRamp()[2],
    dissolve: shadow.life < FADE_SECONDS ? 1 - shadow.life / FADE_SECONDS : 0,
  };
}

/** the shadow may be left now; refuses the press when it is still resting */
export function shadowReady(): boolean {
  if (own<ShadowState>().shadowRest > 0) {
    refuseCore();
    return false;
  }
  return true;
}

/** leave the shadow where she stands, facing the way she faces */
export function placeShadow(): void {
  const state = own<ShadowState>();
  const shadow: Shadow = {
    x: hero.x,
    y: hero.y,
    face: hero.face,
    life: lifeOf(),
    dance: [],
    t: 0,
    struck: new Map(),
    step: (dt) => stepShadow(shadow, dt),
    views: () => [shadowView(shadow)],
  };
  state.shadow = shadow;
  vfx({ kind: "ring", x: hero.x, y: hero.y - 4, ramp: RAMPS.dusk, radius: 22, life: 0.22, bend: 0.3 });
  sfx.cast();
  addObject(shadow);
}

/** the shadow plays these moves where it stands, one after another, facing her */
export function shadowDance(steps: readonly ShadowStep[]): void {
  const shadow = own<ShadowState>().shadow;
  if (!shadow || steps.length === 0) {
    return;
  }
  if (shadow.dance.length === 0) {
    shadow.t = 0;
    shadow.struck.clear();
    turnToHero(shadow);
  }
  shadow.dance.push(...steps);
}

/** she and her shadow trade places, and every foe between them is cut */
export function swapShadow(): Landed[] {
  const shadow = own<ShadowState>().shadow;
  if (!shadow) {
    return [];
  }
  const from = { x: hero.x, y: hero.y };
  const to = safeHeroDestination(shadow.x, shadow.y);
  const between = foesOnLine(from.x, from.y - CHEST, to.x, to.y - CHEST, LINE.half);
  Object.assign(hero, { x: to.x, y: to.y, vx: 0, vy: 0, ground: false });
  hero.inv = Math.max(hero.inv, SHELTER);
  const cost = tech("ve_shadow") > 1 ? 0 : SWAP_COST;
  Object.assign(shadow, { x: from.x, y: from.y, life: Math.max(FADE_SECONDS, shadow.life - cost) });
  vfx({
    kind: "line",
    x: from.x,
    y: from.y - CHEST,
    toX: to.x,
    toY: to.y - CHEST,
    width: 10,
    ramp: RAMPS.dusk,
    life: 0.24,
  });
  vfx({
    kind: "line",
    x: from.x,
    y: from.y - CHEST,
    toX: to.x,
    toY: to.y - CHEST,
    width: 4,
    ramp: RAMPS.dawn,
    life: 0.18,
  });
  sfx.warp();
  return between.flatMap((foe) => {
    const hit = strikeFoe(
      foe,
      { power: LINE.power, breaks: LINE.breaks, push: LINE.push },
      {
        kind: "core",
        move: "swap",
        fromX: from.x,
      },
    );
    return hit ? [hit] : [];
  });
}

export function tickShadow(dt: number): void {
  const state = own<ShadowState>();
  state.shadowRest = Math.max(0, state.shadowRest - dt);
}
