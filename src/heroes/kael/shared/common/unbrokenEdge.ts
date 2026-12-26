import { formRamp, own, strikeAround, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import { sfx } from "../../../../services/audio";
import type { HitSpec, Landed, MoveRun } from "../../../../types/moves";
import { vfx } from "../../../../vfx";

export interface EdgeState {
  ringRun: MoveRun | null;
}

export const freshEdge = (): EdgeState => ({ ringRun: null });

const ENDERS: ReadonlySet<string> = new Set(["lift", "crescent", "riftbreaker"]);
const KEEN = { from: 20, reach: 1.3, power: 1.35 } as const;
const RING = { from: 40, radius: 74, power: 1.5, push: 120, up: 16 } as const;

export function edgeShape(spec: HitSpec, run: MoveRun): HitSpec {
  if (tech("k_edge") === 0 || !ENDERS.has(run.id) || hero.hitCount < KEEN.from) {
    return spec;
  }
  const [x0, y0, x1, y1] = spec.box;
  return { ...spec, box: [x0 * KEEN.reach, y0, x1 * KEEN.reach, y1], power: spec.power * KEEN.power };
}

export function edgeLanded(hit: Landed): void {
  const run = hero.run;
  const state = own<EdgeState>();
  if (
    tech("k_edge") < 2 ||
    !run ||
    hit.move !== run.id ||
    !ENDERS.has(run.id) ||
    state.ringRun === run ||
    hero.hitCount < RING.from
  ) {
    return;
  }
  state.ringRun = run;
  const x = hero.x;
  const y = hero.y - RING.up;
  const ramp = formRamp();
  vfx({ kind: "ring", x, y, ramp, radius: RING.radius, life: 0.28, bend: 0.8 });
  vfx({ kind: "book", book: "shards", x, y, ramp, size: RING.radius * 1.3, life: 0.26 });
  sfx.shatter(1.1);
  strikeAround(x, y, RING.radius, { power: RING.power, push: RING.push }, { kind: "core", move: "ring" });
}
