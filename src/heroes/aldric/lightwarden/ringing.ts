import { own, strikeFoe, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Landed, MoveRun } from "../../../types/moves";
import { hallowedFoes, heroHallowed, layPatch } from "./hallowed";
import { callPillars, pillarOn } from "./pillars";

export interface BellState {
  bellRun: MoveRun | null;
  naveRun: MoveRun | null;
  naveCuts: number;
}

export const freshBell = (): BellState => ({ bellRun: null, naveRun: null, naveCuts: 0 });

const CUTS: ReadonlySet<string> = new Set(["cut1", "cut2", "cut3"]);
const BELL = { power: 1.2, breaks: 1 } as const;
const NAVE = { every: 3, power: 1.6, breaks: 1 } as const;
const STAR = { power: 1.3, breaks: 1 } as const;

function ringBell(hit: Landed, run: MoveRun): void {
  const rank = tech("al_lw_bell");
  const state = own<BellState>();
  if (rank === 0 || run.id !== "bash" || state.bellRun === run) {
    return;
  }
  state.bellRun = run;
  const rings = rank > 1 && heroHallowed();
  layPatch(hit.foe.x, hero.y);
  if (!rings) {
    return;
  }
  for (const foe of hallowedFoes()) {
    if (foe !== hit.foe) {
      strikeFoe(foe, { ...BELL, weight: "light" }, { kind: "core", move: "bell" });
    }
  }
  sfx.chime(2);
}

function callFromNave(hit: Landed, run: MoveRun): void {
  const state = own<BellState>();
  if (tech("al_lw_nave") < 2 || !CUTS.has(run.id) || !heroHallowed()) {
    return;
  }
  if (state.naveRun !== run) {
    state.naveRun = run;
    state.naveCuts++;
  }
  if (state.naveCuts % NAVE.every === 0) {
    pillarOn(hit.foe, NAVE.power, NAVE.breaks);
  }
}

export function landsLit(hit: Landed): void {
  const run = hero.run;
  if (run && hit.move === run.id) {
    ringBell(hit, run);
    callFromNave(hit, run);
  }
}

export function landMorningStar(): void {
  const rank = tech("al_lw_star");
  if (rank === 0) {
    return;
  }
  const lit = heroHallowed();
  layPatch(hero.x, hero.y);
  if (rank > 1 && lit) {
    callPillars(STAR.power, STAR.breaks);
  }
}
