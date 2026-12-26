import { formRamp, own, pressLag, strikeAround, tech } from "../../../combat";
import { hero, rng } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { RAMPS, vfx } from "../../../vfx";
import { CHEST } from "../shared/aim";
import { emptyRounds, hotLeft, loadRounds, roundCap, roundsLeft } from "../shared/rounds";
import { blowSmoke } from "../shared/smoke";
import { hammer, loaded } from "../shared/sounds";

interface Reload {
  t: number;
  spot: number;
  missed: boolean;
}

export interface ReloadState {
  reload: Reload | null;
}

export const RELOAD_RUN = 0.9;
const MISSED_RUN = 1.4;
const SPOT = { earliest: 0.42, latest: 0.66, half: 0.055 } as const;
const BAR = { width: 30, up: 44, life: 0.03 } as const;
const HOT_BLAST = { radius: 48, power: 1.6, push: 170 } as const;

export const freshReload = (): ReloadState => ({ reload: null });

export const reloading = (): Reload | null => own<ReloadState>().reload;

const spotHalf = (): number => SPOT.half * (tech("ca_reload") > 0 ? 2 : 1);

export function startReload(): boolean {
  const state = own<ReloadState>();
  if (state.reload || (roundsLeft() === roundCap() && hotLeft() === roundCap())) {
    return false;
  }
  emptyRounds();
  state.reload = { t: 0, spot: rng.range(SPOT.earliest, SPOT.latest), missed: false };
  hammer();
  blowSmoke();
  return true;
}

function finish(hot: boolean): void {
  own<ReloadState>().reload = null;
  loadRounds(roundCap(), hot);
  loaded(hot);
  if (!hot) {
    return;
  }
  const ramp = formRamp();
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp, radius: 30, life: 0.22, bend: 0.3 });
  vfx({
    kind: "sparks",
    x: hero.x,
    y: hero.y - CHEST,
    ramp,
    count: 10,
    angle: 90,
    spread: 160,
    speed: 110,
    life: 0.2,
    length: 3,
  });
  if (tech("ca_reload") > 1) {
    strikeAround(
      hero.x,
      hero.y - CHEST,
      HOT_BLAST.radius,
      { power: HOT_BLAST.power, breaks: 1, push: HOT_BLAST.push },
      { kind: "core", move: "reload" },
    );
    vfx({
      kind: "book",
      book: "burstHeavy",
      x: hero.x,
      y: hero.y - CHEST,
      ramp,
      size: HOT_BLAST.radius * 2,
      life: 0.2,
    });
  }
}

export function judgeReload(): void {
  const reload = reloading();
  if (!reload || reload.missed) {
    return;
  }
  if (Math.abs(reload.t - pressLag() - reload.spot) <= spotHalf()) {
    finish(true);
    return;
  }
  reload.missed = true;
  sfx.denied();
}

function drawBar(reload: Reload): void {
  const left = hero.x - BAR.width / 2;
  const y = hero.y - BAR.up;
  const at = (t: number): number => left + (BAR.width * Math.min(t, RELOAD_RUN)) / RELOAD_RUN;
  const half = spotHalf();
  vfx({ kind: "line", x: left, y, toX: left + BAR.width, toY: y, width: 2, ramp: RAMPS.smoke, life: BAR.life });
  vfx({
    kind: "line",
    x: at(reload.spot - half),
    y,
    toX: at(reload.spot + half),
    toY: y,
    width: 4,
    ramp: formRamp(),
    life: BAR.life,
  });
  const mark = at(reload.missed ? reload.t * (RELOAD_RUN / MISSED_RUN) : reload.t);
  vfx({
    kind: "line",
    x: mark,
    y: y - 4,
    toX: mark,
    toY: y + 4,
    width: 2,
    ramp: reload.missed ? RAMPS.danger : RAMPS.steel,
    life: BAR.life,
  });
}

export function tickReload(dt: number): void {
  const reload = reloading();
  if (!reload) {
    return;
  }
  reload.t += dt;
  drawBar(reload);
  if (reload.t >= (reload.missed ? MISSED_RUN : RELOAD_RUN)) {
    finish(false);
  }
}
