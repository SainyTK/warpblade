import { kit, own, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { HitSpec, MoveRun } from "../../../types/moves";

const QUIET_SECONDS = 2.4;
const FADE_EVERY = 1.2;
const LOST_WHEN_HURT = 2;
const LOST_OFF_BEAT = 2;
const REACH_PER_TEMPO = 0.06;
const HASTE_PER_TEMPO = 0.025;

export interface TempoState {
  tempo: number;
  step: number;
  quiet: number;
}

export const freshTempo = (): TempoState => ({ tempo: 0, step: 0, quiet: 0 });

export const tempoOf = (): number => own<TempoState>().tempo;

export const tempoCap = (): number => kit().gauge().max;

export function gainTempo(cap: number, amount = 1): void {
  const state = own<TempoState>();
  state.tempo = Math.min(cap, state.tempo + amount);
  state.quiet = 0;
  sfx.chime(state.tempo);
}

export function loseTempo(amount: number): void {
  const state = own<TempoState>();
  state.tempo = Math.max(0, state.tempo - amount);
}

export const missBeat = (): void => loseTempo(tech("ce_glint") > 1 ? 1 : LOST_OFF_BEAT);

export const tempoHurt = (): void => loseTempo(LOST_WHEN_HURT);

export function spendTempo(): number {
  const state = own<TempoState>();
  const spent = state.tempo;
  state.tempo = 0;
  return spent;
}

export function fillTempo(cap: number): void {
  const state = own<TempoState>();
  state.tempo = cap;
  state.quiet = 0;
  sfx.chime(cap);
}

export function tickTempo(dt: number): void {
  const state = own<TempoState>();
  if (hero.run?.def.button === "light") {
    return;
  }
  state.quiet += dt;
  if (state.tempo > 0 && state.quiet > QUIET_SECONDS + FADE_EVERY) {
    state.quiet = QUIET_SECONDS;
    loseTempo(1);
  }
}

const thrusting = (run: MoveRun | null): boolean => run?.def.button === "light";

export function tempoShape(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (!thrusting(run)) {
    return spec;
  }
  const [x0, y0, x1, y1] = spec.box;
  return { ...spec, box: [x0, y0, x1 * (1 + REACH_PER_TEMPO * tempoOf()), y1] };
}

export const tempoHaste = (): number => (thrusting(hero.run) ? 1 + HASTE_PER_TEMPO * tempoOf() : 1);
