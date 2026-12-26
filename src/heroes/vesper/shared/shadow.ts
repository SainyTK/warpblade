import { addObject, boxFrom, formRamp, type HeroObject, own, refuseCore, strike, tech } from "../../../combat";
import { character, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { HitSpec, MoveDef } from "../../../types/moves";
import type { SpriteView } from "../../../types/stageView";
import { hex } from "../../../utils/color";
import { sheetId } from "../../../utils/forms";
import { RAMPS, vfx } from "../../../vfx";
import type { BladeMark } from "./blades";
import { frameAt } from "./frameAt";
import { lureFoes } from "./lure";

const SHADOW_SECONDS = 6;
const LONG_SHADOW_SECONDS = 9;
const REST_SECONDS = 0.8;
const POWER = 0.8;
const TINT = hex("#120a26");
export const FADE_SECONDS = 0.4;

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
  letGo(): void;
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
    shadow.letGo();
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
  shadow.letGo();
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

export function shadowReady(): boolean {
  if (own<ShadowState>().shadowRest > 0) {
    refuseCore();
    return false;
  }
  return true;
}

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
    letGo: () => {},
    step: (dt) => stepShadow(shadow, dt),
    views: () => [shadowView(shadow)],
  };
  state.shadow = shadow;
  shadow.letGo = lureFoes(shadow);
  vfx({ kind: "ring", x: hero.x, y: hero.y - 4, ramp: RAMPS.dusk, radius: 22, life: 0.22, bend: 0.3 });
  sfx.cast();
  addObject(shadow);
}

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

export function tickShadow(dt: number): void {
  const state = own<ShadowState>();
  state.shadowRest = Math.max(0, state.shadowRest - dt);
}
