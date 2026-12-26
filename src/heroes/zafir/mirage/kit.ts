import { ascended, own, refuseCore, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { dervishKit } from "../shared/kit";
import { lures, type Mirage, mirages } from "../shared/mirage";
import { giveMomentum } from "../shared/momentum";
import { SPIN_MOVES } from "../shared/spins";
import { startVault } from "../shared/vault";
import { whirling } from "../shared/whirl";
import { bodyDouble } from "./double";
import { type EchoBeat, echoFling, echoKick, echoSpins, echoWhirl, leaveEcho } from "./echoes";
import { callFinale, dropFinale, type FinaleState, freshFinale } from "./finale";
import { MIRAGE_MOVES } from "./moves";
import { partWays } from "./parting";
import { echoStep } from "./steps";
import { stealStep } from "./stolen";
import { freshSwap, pressSwap, type SwapState, tickSwap } from "./swap";
import { freshThread, type ThreadState, tickThread } from "./thread";

type MirageState = EchoBeat & SwapState & FinaleState & ThreadState;

const TURN_MORE = 5;
const SPLIT = 28;
const STUN = 0.6;
const BELL_SPLIT = 16;

const hidden = (): boolean => own<SwapState>().hideLeft > 0;

function turned(dir: number): void {
  if (!hero.ground && tech("za_mir_echo") < 2) {
    return;
  }
  partWays(leaveEcho(hero.x, hero.y, dir, hero.ground ? "turnB" : "airB"), -dir);
  giveMomentum(TURN_MORE);
}

function ring(m: Mirage, foe: Enemy | null): void {
  if (foe && tech("za_mir_bells") > 0) {
    foe.stun = Math.max(foe.stun, STUN);
  }
  if (tech("za_mir_bells") > 1) {
    leaveEcho(m.x - BELL_SPLIT, m.y, m.face, "mirage");
    leaveEcho(m.x + BELL_SPLIT, m.y, m.face, "mirage");
  }
}

function vault(): boolean {
  if (lures().length > 0) {
    refuseCore();
    return true;
  }
  const from = startVault();
  if (!from) {
    return false;
  }
  for (const side of [-1, 1]) {
    leaveEcho(from.x + side * SPLIT, from.y, from.face, "mirage", ring);
  }
  return true;
}

export const MIRAGE_DANCER = dervishKit({
  moves: MIRAGE_MOVES,
  skill: "hall",
  own: (): MirageState => ({ echoBeat: 0, ...freshSwap(), ...freshFinale(), ...freshThread() }),
  core: vault,
  evade: () => pressSwap(ascended("za_mir_vanish")),
  turned,
  bounced: echoStep,
  meets: bodyDouble,
  perfect: stealStep,
  tick(dt) {
    tickSwap(dt);
    tickThread(dt);
    if (whirling()) {
      echoWhirl(dt, own<EchoBeat>());
    }
  },
  began(run) {
    if (run.id === "kick" || run.id === "airKick") {
      echoKick(run);
    }
    if (run.id === "fling") {
      echoFling();
    }
    if (SPIN_MOVES.has(run.id)) {
      echoSpins();
    }
  },
  ended: dropFinale,
  landed(hit) {
    if (hit.move === hero.run?.id) {
      own<SwapState>().hideLeft = 0;
      callFinale(hit);
    }
  },
  lit: () => mirages().length > 0,
  hidden,
  alpha: () => (hidden() ? 0.5 : 1),
});
