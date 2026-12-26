import { formRamp, own, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import type { HitSpec, Landed, MoveRun } from "../../../../types/moves";
import { vfx } from "../../../../vfx";

export interface SkyState {
  airHeat: number;
  airRun: MoveRun | null;
}

export const freshSky = (): SkyState => ({ airHeat: 0, airRun: null });

const HEAT = { each: 0.12, most: 6 } as const;
const FOOTHOLD = { radius: 15, life: 0.18 } as const;

const airBlow = (id: string): boolean => id.startsWith("air") || id === "plunge";

export function skyLanded(hit: Landed): void {
  const run = hero.run;
  const state = own<SkyState>();
  if (tech("k_sky") === 0 || !run || hit.move !== run.id || !run.id.startsWith("air") || state.airRun === run) {
    return;
  }
  state.airRun = run;
  state.airHeat = Math.min(HEAT.most, state.airHeat + 1);
  hero.jumps = 0;
  vfx({
    kind: "ring",
    x: hero.x,
    y: hero.y,
    ramp: formRamp(),
    radius: FOOTHOLD.radius,
    life: FOOTHOLD.life,
    bend: 0.2,
  });
}

export function skyShape(spec: HitSpec, run: MoveRun): HitSpec {
  if (tech("k_sky") < 2 || !airBlow(run.id)) {
    return spec;
  }
  return { ...spec, power: spec.power * (1 + HEAT.each * own<SkyState>().airHeat) };
}

export function settleSky(): void {
  own<SkyState>().airHeat = 0;
}
