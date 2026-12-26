import { ascended, heal, own, refuseCore, tech } from "../../../combat";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { GaugeView } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { SHADE_SMOKE } from "./smoke";

const PIPS = 3;
const RETURN_EVERY = 7;
const HIDE_SECONDS = 2;
const LONG_HIDE_SECONDS = 4;
const SHORT_HIDE = 1;
const ASSASSIN_HEAL = 0.06;
const BLIND_REACH = 64;
const SEEN_ALPHA = 1;
const HIDDEN_ALPHA = 0.32;
const EDGE_SECONDS = 0.5;
const EDGE_ALPHA = 0.62;
const CHEST = 18;

export interface VeilState {
  veil: number;
  veilIn: number;
  hidden: number;
  exposed: number;
  vanishLeft: number;
}

export const freshVeil = (): VeilState => ({
  veil: PIPS,
  veilIn: RETURN_EVERY,
  hidden: 0,
  exposed: 0,
  vanishLeft: 0,
});

export const isHidden = (): boolean => own<VeilState>().hidden > 0;

export function onEdge(): boolean {
  const { vanishLeft } = own<VeilState>();
  return tech("ve_ns_edge") > 0 && vanishLeft > 0 && vanishLeft <= EDGE_SECONDS;
}

export function hide(seconds: number): void {
  const state = own<VeilState>();
  state.hidden = Math.max(state.hidden, seconds);
  vfx({ kind: "book", book: "smoke", x: hero.x, y: hero.y - CHEST, ramp: SHADE_SMOKE, size: 30, life: 0.22 });
}

export function giveVeil(): void {
  const state = own<VeilState>();
  state.veil = Math.min(PIPS, state.veil + 1);
}

export function spendVeil(): boolean {
  const state = own<VeilState>();
  if (state.veil < 1) {
    return false;
  }
  state.veil--;
  return true;
}

export function vanish(): boolean {
  const state = own<VeilState>();
  if (state.veil < 1 || state.hidden > 0) {
    refuseCore();
    return false;
  }
  state.veil--;
  state.vanishLeft = tech("ve_ns_veil") > 0 ? LONG_HIDE_SECONDS : HIDE_SECONDS;
  hide(state.vanishLeft);
  sfx.dodge();
  if (tech("ve_ns_veil") > 1) {
    for (const foe of game.enemies) {
      if (foe.hp > 0 && Math.abs(foe.x - hero.x) < BLIND_REACH) {
        foe.blind = Math.max(foe.blind, HIDE_SECONDS);
      }
    }
    vfx({
      kind: "book",
      book: "smoke",
      x: hero.x,
      y: hero.y - CHEST,
      ramp: SHADE_SMOKE,
      size: BLIND_REACH * 1.4,
      life: 0.3,
      alpha: 0.6,
    });
  }
  return true;
}

export function reveal(): void {
  const state = own<VeilState>();
  state.hidden = 0;
  state.vanishLeft = 0;
  state.exposed = SHORT_HIDE;
}

export function killedFromHiding(): void {
  giveVeil();
  heal(ASSASSIN_HEAL);
  if (ascended("ve_nightfall")) {
    hide(SHORT_HIDE);
  }
}

function tickEdge(dt: number): void {
  const state = own<VeilState>();
  const before = onEdge();
  state.vanishLeft = Math.max(0, state.vanishLeft - dt);
  if (!before && onEdge()) {
    vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp: SHADE_SMOKE, radius: 24, life: 0.24, bend: 0.4 });
    sfx.chime(6);
  }
}

export function tickVeil(dt: number): void {
  const state = own<VeilState>();
  state.hidden = Math.max(0, state.hidden - dt);
  tickEdge(dt);
  state.exposed = Math.max(0, state.exposed - dt);
  if (state.veil >= PIPS) {
    return;
  }
  state.veilIn -= dt;
  if (state.veilIn <= 0) {
    state.veilIn = RETURN_EVERY;
    giveVeil();
  }
}

export function veilAlpha(): number {
  if (!isHidden()) {
    return SEEN_ALPHA;
  }
  return onEdge() ? EDGE_ALPHA : HIDDEN_ALPHA;
}

export const veilGauge = (): GaugeView => ({
  kind: "pips",
  label: "VEIL",
  value: own<VeilState>().veil,
  max: PIPS,
  lit: isHidden(),
});
