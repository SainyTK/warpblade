import { ascended, heldDirection, own, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Landed } from "../../../types/moves";
import { openWound } from "../shared/wounds";
import { flashThrough, foeAhead } from "./flashCut";

const WINDOW = { plain: 0.5, long: 1 } as const;
const REACH = 200;
const POWER = 4.5;
const LINK_POWER = 0.4;
const GATHER = 120;
const CHAIN_MOVES: ReadonlySet<string> = new Set(["draw", "airDraw", "chainDraw", "flash", "tapFlash"]);

export interface ChainState {
  /** seconds left to press J and flash on */
  chainLeft: number;
  links: number;
  /** Rolling Thunder lets one draw that does not kill keep the chain */
  spare: boolean;
}

export const freshChain = (): ChainState => ({ chainLeft: 0, links: 0, spare: false });

export const chaining = (): boolean => own<ChainState>().chainLeft > 0;

const window = (): number => (tech("sa_rn_chain") > 0 ? WINDOW.long : WINDOW.plain);

/** a draw that kills opens the chain */
export function chainFelled(hit: Landed): void {
  if (!hit.move || !CHAIN_MOVES.has(hit.move)) {
    return;
  }
  const state = own<ChainState>();
  if (state.chainLeft <= 0 && hit.move !== "chainDraw") {
    state.links = 0;
    state.spare = tech("sa_rn_chain") > 1;
  }
  state.chainLeft = window();
  sfx.chime(4 + Math.min(state.links, 6));
  if (ascended("sa_asc_gather")) {
    const [x] = enemyCenter(hit.foe);
    for (const foe of game.enemies.filter((e) => e.hp > 0 && Math.abs(enemyCenter(e)[0] - x) <= GATHER)) {
      openWound(foe, 1, 1);
    }
  }
}

/** J inside the chain: flash to the next foe the held way and draw at once */
export function chainDraw(): boolean {
  const state = own<ChainState>();
  const dir = heldDirection() || hero.face;
  const foe = foeAhead(dir, REACH);
  if (!foe) {
    return false;
  }
  state.chainLeft = 0;
  state.links++;
  const hits = flashThrough(foe, {
    power: POWER + LINK_POWER * state.links,
    breaks: 2,
    kind: "heavy",
    move: "chainDraw",
  });
  for (const hit of hits) {
    openWound(hit.foe, 1, 1);
  }
  if (!hits.some((hit) => hit.killed) && state.spare) {
    state.spare = false;
    state.chainLeft = window();
  }
  return true;
}

export function tickChain(dt: number): void {
  const state = own<ChainState>();
  state.chainLeft = Math.max(0, state.chainLeft - dt);
}
