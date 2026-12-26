import { ascended, downHeld, giveEnergy, own, start, tech } from "../../../combat";
import { PERFECT_EVADE } from "../../../constants/duel";
import { hero } from "../../../game/state";
import { type AnchorState, giveAnchor, spendAnchor } from "../shared/anchors";
import { swordsOut } from "../shared/sword";
import { type WarpCut, warpTo } from "../shared/warp";
import { tearOut } from "./buried";
import { openRift } from "./rifts";

export interface CrossState {
  row: number;
  rowLeft: number;
  freeFor: number;
}

export const freshCross = (): CrossState => ({ row: 0, rowLeft: 0, freeFor: 0 });

const CHEST = 17;
const ROW_SECONDS = 1.6;
const ROW_POWER = 0.25;
const FREE_EVERY = 3;
const HUNGER_ENERGY = 5;
const WARP_FUSE = 0.42;
const SKATE_FUSE = 0.85;
const FREE = { seconds: 4, power: 2 } as const;

const swordsHeld = (): number => (ascended("k_threefold") ? 3 : 2);

function feedHunger(cut: WarpCut): void {
  if (tech("k_rift_hunger") > 0) {
    giveEnergy(cut.hits.length * HUNGER_ENERGY);
  }
  if (tech("k_rift_hunger") > 1 && cut.hits.some((hit) => hit.killed)) {
    giveAnchor();
  }
}

function crossSwords(): boolean {
  const state = own<CrossState>();
  const path = [...swordsOut()].sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x));
  state.row = state.rowLeft > 0 ? state.row + 1 : 1;
  state.rowLeft = ROW_SECONDS;
  const free = state.freeFor > 0;
  state.freeFor = 0;
  const power = (tech("k_rift_endless") > 0 ? 1 + ROW_POWER * (state.row - 1) : 1) * (free ? FREE.power : 1);
  const fuse = tech("k_rift_skate") > 0 ? SKATE_FUSE : WARP_FUSE;
  for (const sword of path) {
    tearOut(sword);
    const cut = warpTo(sword, power);
    openRift(
      { x: cut.from[0], y: cut.from[1] - CHEST },
      { x: cut.to[0], y: cut.to[1] - CHEST },
      { fuse, warped: true },
    );
    feedHunger(cut);
  }
  if (free || (tech("k_rift_endless") > 1 && state.row % FREE_EVERY === 0)) {
    giveAnchor(path.length);
  }
  if (tech("k_rift_vanish") > 0) {
    hero.slip = PERFECT_EVADE.window;
  }
  return start("arrive");
}

function throwNext(): boolean {
  if (!spendAnchor()) {
    return true;
  }
  return start(downHeld() ? "plant" : "throw", { n: hero.face });
}

export function pressCross(): boolean {
  const out = swordsOut().length;
  if (out > 0 && (out >= swordsHeld() || downHeld() || own<AnchorState>().anchors < 1)) {
    return crossSwords();
  }
  return throwNext();
}

export function freeNextCrossing(): void {
  if (tech("k_rift_vanish") > 1) {
    own<CrossState>().freeFor = FREE.seconds;
  }
}

export function tickCross(dt: number): void {
  const state = own<CrossState>();
  state.rowLeft = Math.max(0, state.rowLeft - dt);
  state.freeFor = Math.max(0, state.freeFor - dt);
}
