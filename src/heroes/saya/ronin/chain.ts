import { ascended, heldDirection, own, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { Landed } from "../../../types/moves";
import { openWound } from "../shared/wounds";
import { closeInThunder } from "./closingThunder";
import { flashThrough, foeAhead } from "./flashCut";
import { felledByStorm, runStorm, stormKeepsChain } from "./runningStorm";
import { chainWaits } from "./stormWalk";
import { woundCap } from "./thunder";

const WINDOW = { plain: 0.5, long: 1 } as const;
const REACH = 200;
const POWER = 4.5;
const LINK_POWER = 0.4;
const MOST_LINKS = 12;
const GATHER = 120;
const STORM_WAIT = 0.12;
const CHAIN_MOVES: ReadonlySet<string> = new Set(["draw", "airDraw", "chainDraw", "flash", "tapFlash"]);

export interface ChainState {
  chainLeft: number;
  links: number;
  spare: boolean;
  chainKills: number;
  stormWait: number;
}

export const freshChain = (): ChainState => ({ chainLeft: 0, links: 0, spare: false, chainKills: 0, stormWait: 0 });

export const chaining = (): boolean => own<ChainState>().chainLeft > 0;

const window = (): number => (tech("sa_rn_chain") > 0 ? WINDOW.long : WINDOW.plain);

export function openChain(): void {
  const state = own<ChainState>();
  if (state.chainKills === 0 && state.chainLeft <= 0) {
    state.links = 0;
    state.spare = tech("sa_rn_chain") > 1;
  }
  state.chainLeft = window();
  sfx.chime(4 + Math.min(state.links, 6));
}

function gatherStorm(fallen: Enemy): void {
  if (!ascended("sa_asc_gather")) {
    return;
  }
  const [x] = enemyCenter(fallen);
  for (const foe of game.enemies.filter((e) => e.hp > 0 && Math.abs(enemyCenter(e)[0] - x) <= GATHER)) {
    openWound(foe, 1, woundCap());
  }
}

export function chainFelled(hit: Landed): void {
  if (!felledByStorm(hit) && !(hit.move && CHAIN_MOVES.has(hit.move))) {
    return;
  }
  openChain();
  own<ChainState>().chainKills++;
  gatherStorm(hit.foe);
}

export function chainDraw(): boolean {
  const state = own<ChainState>();
  const dir = heldDirection() || hero.face;
  const foe = foeAhead(dir, REACH);
  if (!foe) {
    return false;
  }
  state.chainLeft = 0;
  state.stormWait = stormKeepsChain() ? STORM_WAIT : 0;
  state.links++;
  const hits = flashThrough(foe, {
    power: POWER + LINK_POWER * Math.min(MOST_LINKS, state.links),
    breaks: 2,
    kind: "heavy",
    move: "chainDraw",
  });
  for (const hit of hits) {
    openWound(hit.foe, 1, woundCap());
  }
  runStorm(hits);
  if (!hits.some((hit) => hit.killed) && state.spare) {
    state.spare = false;
    state.chainLeft = window();
  }
  return true;
}

export function tickChain(dt: number): void {
  const state = own<ChainState>();
  state.stormWait = Math.max(0, state.stormWait - dt);
  if (!ascended("sa_asc_patient") && !chainWaits()) {
    state.chainLeft = Math.max(0, state.chainLeft - dt);
  }
  if (state.chainKills > 0 && state.chainLeft <= 0 && state.stormWait <= 0) {
    const kills = state.chainKills;
    state.chainKills = 0;
    closeInThunder(kills);
  }
}
