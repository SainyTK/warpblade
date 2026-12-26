import { formRamp, own, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import { sfx } from "../../../../services/audio";
import type { BlowAnswer, FoeBlow, HitSpec, MoveRun } from "../../../../types/moves";
import { vfx } from "../../../../vfx";

export interface DrawState {
  drawn: number;
  drawSparkIn: number;
}

export const freshDraw = (): DrawState => ({ drawn: 0, drawSparkIn: 0 });

const DRAW = { at: 0.16, full: 0.75, power: 1.3, breaks: 3, soak: 0.5 } as const;
const TIP = { behind: 16, up: 42 } as const;
const SPARK = { every: 0.07, least: 14, more: 20, life: 0.1 } as const;
const FULL_RING = { radius: 30, life: 0.24, chime: 6 } as const;

const drawing = (run: MoveRun | null): run is MoveRun =>
  run?.id === "cleave" && run.held && run.t >= DRAW.at && tech("k_cleave") > 0;

function showDraw(share: number, dt: number): void {
  const state = own<DrawState>();
  state.drawSparkIn -= dt;
  if (state.drawSparkIn > 0) {
    return;
  }
  state.drawSparkIn = SPARK.every;
  vfx({
    kind: "book",
    book: "orb",
    x: hero.x - hero.face * TIP.behind,
    y: hero.y - TIP.up,
    ramp: formRamp(),
    size: SPARK.least + SPARK.more * share,
    life: SPARK.life,
    layer: "front",
  });
}

function reachFull(): void {
  vfx({
    kind: "ring",
    x: hero.x - hero.face * TIP.behind,
    y: hero.y - TIP.up,
    ramp: formRamp(),
    radius: FULL_RING.radius,
    life: FULL_RING.life,
    bend: 0.4,
  });
  sfx.chime(FULL_RING.chime);
}

export function drawBegan(run: MoveRun): void {
  if (run.id === "cleave") {
    own<DrawState>().drawn = 0;
  }
}

export function tickDraw(dt: number): void {
  const run = hero.run;
  if (!drawing(run)) {
    return;
  }
  const state = own<DrawState>();
  const before = state.drawn;
  state.drawn = Math.min(DRAW.full, before + dt);
  const share = state.drawn / DRAW.full;
  run.t = DRAW.at;
  run.power = 1 + DRAW.power * share;
  showDraw(share, dt);
  if (before < DRAW.full && state.drawn >= DRAW.full) {
    reachFull();
  }
}

export function drawShape(spec: HitSpec, run: MoveRun): HitSpec {
  const full = run.id === "cleave" && tech("k_cleave") > 1 && own<DrawState>().drawn >= DRAW.full;
  return full ? { ...spec, breaks: DRAW.breaks } : spec;
}

export function drawMeets(blow: FoeBlow): BlowAnswer {
  return !blow.red && tech("k_cleave") > 1 && drawing(hero.run) ? { kind: "soak", share: DRAW.soak } : null;
}
