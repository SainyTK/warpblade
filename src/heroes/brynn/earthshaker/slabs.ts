import { addObject, formRamp, type HeroObject, own, strike, tech } from "../../../combat";
import { enemyHalfWidth, walks } from "../../../game/enemies/enemy";
import { lowerWard, raiseWard } from "../../../game/shotWards";
import { character, game, hero } from "../../../game/state";
import { boxHit, dust } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { SpriteView } from "../../../types/stageView";
import type { Box } from "../../../types/world";
import { sheetId } from "../../../utils/forms";
import { vfx } from "../../../vfx";

const HALF = 8;
const HEIGHT = 36;
const TALL = 72;
const FEET = 6;
const WARD = 20;
const RISE_SECONDS = 0.1;
export const SLAB_SCALE = 0.6;
const LIFE = 6;
const MOST = 3;
const RISE = { power: 1, breaks: 1, launch: -260 } as const;

export interface Slab extends HeroObject {
  x: number;
  y: number;
  /** gone from the world: smashed, thrown or crumbled */
  gone: boolean;
}

export interface SlabState {
  slabs: Slab[];
}

export const freshSlabs = (): SlabState => ({ slabs: [] });

const slabLife = (): number => LIFE * (tech("br_es_slab") > 0 ? 2 : 1);

const slabMost = (): number => (tech("br_es_slab") > 1 ? 5 : MOST);

export const slabBox = (s: Slab): Box => [s.x - HALF, s.y - HEIGHT, s.x + HALF, s.y];

export const standingSlabs = (): readonly Slab[] => own<SlabState>().slabs.filter((s) => !s.gone);

export const slabsIn = (box: Box): Slab[] => standingSlabs().filter((s) => boxHit(box, slabBox(s)));

function forget(slab: Slab): void {
  const state = own<SlabState>();
  state.slabs = state.slabs.filter((s) => s !== slab);
}

function crumble(slab: Slab): void {
  slab.gone = true;
  dust(slab.x, slab.y, 6);
}

/** a walking foe meets the slab and stays on its own side */
function holdBack(slab: Slab, e: Enemy): void {
  if (e.hp <= 0 || e.air || !walks(e) || Math.abs(e.y - slab.y) > FEET) {
    return;
  }
  const half = enemyHalfWidth(e);
  const gap = e.x - slab.x;
  if (Math.abs(gap) >= HALF + half) {
    return;
  }
  if (e.rank !== "minion") {
    crumble(slab);
    return;
  }
  const side = Math.sign(gap) || -hero.face;
  e.x = slab.x + side * (HALF + half);
  if (Math.sign(e.vx) === -side) {
    e.vx = 0;
  }
}

function slabView(slab: Slab, age: number): SpriteView {
  const risen = Math.min(1, age / RISE_SECONDS);
  const left = slabLife() - age;
  return {
    sheet: sheetId(character, hero.form),
    frame: "slab",
    x: slab.x,
    y: slab.y - (HEIGHT / 2) * risen,
    face: 1,
    scaleX: SLAB_SCALE,
    scaleY: SLAB_SCALE * risen,
    layer: "back",
    alpha: left < 1 ? 0.5 + left * 0.5 : 1,
  };
}

/** a slab of stone bursts up from the floor: it throws what stands on it, and blocks foes and shots until it falls */
export function raiseSlab(x: number, y: number, tall = false): Slab {
  const state = own<SlabState>();
  const standing = state.slabs.filter((s) => !s.gone);
  if (standing.length >= slabMost()) {
    crumble(standing[0]);
  }
  let age = 0;
  const ward = {
    at: () => ({ x, y: y - HEIGHT / 2 }),
    radius: WARD,
    broke(bx: number, by: number) {
      vfx({ kind: "sparks", x: bx, y: by, ramp: formRamp(), count: 5, speed: 90, life: 0.18 });
    },
  };
  const slab: Slab = {
    x,
    y,
    gone: false,
    tag: "slab",
    step(dt) {
      age += dt;
      for (const e of game.enemies) {
        if (!slab.gone) {
          holdBack(slab, e);
        }
      }
      const over = slab.gone || age >= slabLife();
      if (over) {
        lowerWard(ward);
        forget(slab);
        if (!slab.gone) {
          crumble(slab);
        }
      }
      return !over;
    },
    views: () => [slabView(slab, age)],
  };
  raiseWard(ward);
  state.slabs = [...state.slabs, slab];
  strike([x - HALF - 4, y - (tall ? TALL : HEIGHT), x + HALF + 4, y], RISE, { kind: "core", move: "slab" });
  vfx({ kind: "book", book: "pillar", x, y: y - 10, ramp: formRamp(), size: tall ? 30 : 22, life: 0.16 });
  dust(x, y, 6);
  sfx.block();
  return addObject(slab);
}
