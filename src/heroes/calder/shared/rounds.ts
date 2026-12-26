import { own } from "../../../combat";
import { hero } from "../../../game/state";

export interface RoundState {
  rounds: number;
  hot: number;
  filled: boolean;
  last: boolean;
  high: boolean;
  airShot: boolean;
}

export type Round = "hot" | "plain";

const CAPS: Readonly<Record<string, number>> = { base: 6, siege: 6, deadeye: 8 };
const HOT_POWER = 1.5;

export const roundCap = (): number => CAPS[hero.form] ?? CAPS.base;

export const freshRounds = (): RoundState => ({
  rounds: roundCap(),
  hot: 0,
  filled: true,
  last: false,
  high: false,
  airShot: false,
});

export const roundsLeft = (): number => own<RoundState>().rounds;

export const hotLeft = (): number => own<RoundState>().hot;

export function takeRound(): Round | null {
  const state = own<RoundState>();
  if (state.rounds < 1) {
    return null;
  }
  state.rounds--;
  state.last = state.rounds === 0 && state.filled;
  state.filled = state.filled && state.rounds > 0;
  state.high = !hero.ground;
  state.airShot = state.airShot || state.high;
  if (state.hot > 0) {
    state.hot--;
    return "hot";
  }
  return "plain";
}

export function emptyRounds(): number {
  const state = own<RoundState>();
  const had = state.rounds;
  state.rounds = 0;
  state.hot = 0;
  state.last = had > 0 ? state.filled : state.last;
  state.filled = false;
  return had;
}

export function loadRounds(count: number, hot = false): void {
  const state = own<RoundState>();
  state.rounds = Math.min(roundCap(), state.rounds + count);
  state.filled = state.filled || state.rounds === roundCap();
  if (hot) {
    state.hot = Math.min(state.rounds, state.hot + count);
  }
}

export const roundPower = (round: Round | null): number => (round === "hot" ? HOT_POWER : 1);
