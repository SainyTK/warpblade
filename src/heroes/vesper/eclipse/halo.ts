import { ascended, heal, own, tech } from "../../../combat";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { SpriteView } from "../../../types/stageView";
import { RAMPS, vfx } from "../../../vfx";
import { atAnEnd, balanced } from "../shared/balance";
import { beginNight, endNight, nightSeconds } from "./flawlessNight";

const FULL = 100;
const PER_BLOW = 8;
const PER_TURN = 14;
const DRAIN = 14;
const ECLIPSE_HEAL = 0.1;
const ECLIPSE_SECONDS = 6;
const LONG_ECLIPSE_SECONDS = 8;
const TOTALITY_GRACE = 0.6;
const LAST_MOMENT = 0.01;
const BEHIND = 4;
const UP = 42;
const ITEM_SHEET = "vesper/base";

export interface HaloState {
  halo: number;
  eclipse: number;
  stretched: number;
}

export const freshHalo = (): HaloState => ({ halo: 0, eclipse: 0, stretched: 0 });

export const inEclipse = (): boolean => own<HaloState>().eclipse > 0;

const feeding = (): boolean => (ascended("ve_leaning") ? atAnEnd(1) : balanced(1));

export function enterEclipse(): void {
  const state = own<HaloState>();
  state.halo = 0;
  state.stretched = 0;
  heal(ECLIPSE_HEAL);
  state.eclipse = (tech("ve_ed_sun") > 0 ? LONG_ECLIPSE_SECONDS : ECLIPSE_SECONDS) + nightSeconds();
  beginNight();
  vfx({ kind: "ring", x: hero.x, y: hero.y - UP, ramp: RAMPS.dawn, radius: 46, life: 0.32, bend: 0.6 });
  vfx({ kind: "book", book: "orb", x: hero.x, y: hero.y - UP, ramp: RAMPS.dusk, size: 52, life: 0.3, layer: "back" });
  sfx.chime(4);
}

export function fillHalo(turned: boolean, share = 1): void {
  const state = own<HaloState>();
  if (state.eclipse > 0 || !feeding()) {
    return;
  }
  const turn = turned ? PER_TURN * (tech("ve_ed_halo") > 0 ? 2 : 1) : PER_BLOW;
  state.halo = Math.min(FULL, state.halo + turn * share);
  if (state.halo >= FULL) {
    enterEclipse();
  }
}

export function giveHalo(amount: number): void {
  const state = own<HaloState>();
  if (state.eclipse > 0) {
    return;
  }
  state.halo = Math.min(FULL, state.halo + amount);
  if (state.halo >= FULL) {
    enterEclipse();
  }
}

export function lengthenEclipse(seconds: number): void {
  const state = own<HaloState>();
  state.eclipse = Math.max(LAST_MOMENT, state.eclipse + seconds);
}

export function stretchEclipse(seconds: number, most: number): void {
  const state = own<HaloState>();
  const more = Math.min(seconds, most - state.stretched);
  state.stretched += more;
  state.eclipse += more;
}

export function tickHalo(dt: number): boolean {
  const state = own<HaloState>();
  if (state.eclipse > 0) {
    const held = ascended("ve_totality") && balanced(1);
    state.eclipse = held ? Math.max(state.eclipse, TOTALITY_GRACE) : state.eclipse - dt;
    if (state.eclipse > 0) {
      return false;
    }
    endNight();
    return true;
  }
  if (!feeding() && tech("ve_ed_halo") < 2) {
    state.halo = Math.max(0, state.halo - DRAIN * dt);
  }
  return false;
}

export function haloViews(): SpriteView[] {
  const { halo, eclipse } = own<HaloState>();
  const fill = eclipse > 0 ? 1 : halo / FULL;
  if (fill <= 0) {
    return [];
  }
  const pulse = eclipse > 0 ? 1 + Math.sin(game.t * 12) * 0.06 : 1;
  return [
    {
      sheet: ITEM_SHEET,
      frame: "halo",
      x: hero.x - hero.face * BEHIND,
      y: hero.y - UP,
      face: hero.face,
      scaleX: (0.9 + fill * 0.7) * pulse,
      scaleY: (0.9 + fill * 0.7) * pulse,
      alpha: 0.35 + fill * 0.6,
      layer: "back",
      add: eclipse > 0,
    },
  ];
}
