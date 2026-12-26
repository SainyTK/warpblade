import { formRamp, own, strike, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { vfx } from "../../../vfx";
import { chestY, muzzleX } from "../shared/aim";
import { emptyRounds, loadRounds, roundCap } from "../shared/rounds";
import { muzzleAt } from "../shared/shot";
import { blowSmoke } from "../shared/smoke";
import { cannon, hammer, loaded } from "../shared/sounds";
import { applyShell, mixed, readyShells, shellRamp, turnShell } from "./shells";

export interface LoadingState {
  loading: number | null;
}

const SECONDS = 0.8;
const QUICK = 0.5;
const PURGE = { reach: 70, half: 16, perRound: 0.6, push: 150 } as const;

export const freshLoading = (): LoadingState => ({ loading: null });

export const loadTime = (): number => SECONDS * (tech("ca_si_breech") > 0 ? QUICK : 1);

export const loadingFor = (): number | null => own<LoadingState>().loading;

function purge(rounds: number): void {
  if (rounds < 1 || tech("ca_si_breech") < 2) {
    return;
  }
  const x = muzzleX(18);
  const y = chestY();
  const end = x + hero.face * PURGE.reach;
  muzzleAt(x, y, hero.face, 0, 40);
  vfx({ kind: "book", book: "burstHeavy", x: (x + end) / 2, y, ramp: shellRamp(), size: PURGE.reach, life: 0.2 });
  const hits = strike(
    [Math.min(x, end), y - PURGE.half, Math.max(x, end), y + PURGE.half],
    { power: PURGE.perRound * rounds, breaks: 1, push: PURGE.push },
    { kind: "core", move: "purge" },
  );
  applyShell(
    hits.map((h) => h.foe),
    2,
    readyShells(),
  );
  cannon();
}

export function startLoading(): boolean {
  const state = own<LoadingState>();
  if (state.loading !== null) {
    return false;
  }
  purge(emptyRounds());
  state.loading = 0;
  hammer();
  blowSmoke();
  return true;
}

export function tickLoading(dt: number): void {
  const state = own<LoadingState>();
  if (state.loading === null) {
    return;
  }
  state.loading += dt;
  if (state.loading < loadTime()) {
    return;
  }
  state.loading = null;
  if (!mixed()) {
    turnShell();
  }
  loadRounds(roundCap());
  loaded(false);
  vfx({ kind: "ring", x: hero.x, y: hero.y - 18, ramp: shellRamp(), radius: 26, life: 0.24, bend: 0.3 });
  vfx({
    kind: "sparks",
    x: hero.x,
    y: hero.y - 18,
    ramp: formRamp(),
    count: 8,
    angle: 90,
    spread: 140,
    speed: 100,
    life: 0.2,
    length: 3,
  });
}
