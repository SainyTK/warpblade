import { formRamp, objectsTagged, own, strike, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { BULWARK, type Bulwark } from "./bulwark";

export interface GlassState {
  glassRun: MoveRun | null;
}

export const freshGlass = (): GlassState => ({ glassRun: null });

const STRIKES: ReadonlySet<string> = new Set(["cut1", "cut2", "cut3", "bash"]);
const BEAM = { from: 52, reach: 170, half: 12, up: 20, power: 1.2 } as const;

const wallAhead = (): Bulwark | undefined =>
  (objectsTagged(BULWARK) as readonly Bulwark[]).find((wall) => {
    const ahead = (wall.x - hero.x) * hero.face;
    return ahead > 0 && ahead < BEAM.from;
  });

function sendBeam(wall: Bulwark): void {
  const { face } = hero;
  const y = hero.y - BEAM.up;
  const to = wall.x + face * BEAM.reach;
  const ramp = formRamp();
  vfx({
    kind: "book",
    book: "beam",
    x: (wall.x + to) / 2,
    y,
    face,
    ramp,
    size: BEAM.reach,
    stretch: 0.16,
    life: 0.2,
  });
  strike(
    [Math.min(wall.x, to), y - BEAM.half, Math.max(wall.x, to), y + BEAM.half],
    { power: BEAM.power, push: 40, weight: "light" },
    { kind: "evade", move: "glass", fromX: wall.x },
  );
  sfx.chime(4);
}

export function tickGlass(): void {
  const run = hero.run;
  const state = own<GlassState>();
  const rank = tech("al_lw_glass");
  if (rank === 0 || !run || state.glassRun === run || !STRIKES.has(run.id) || run.t < (run.def.hits?.[0].at ?? 0)) {
    return;
  }
  state.glassRun = run;
  const wall = wallAhead();
  if (!wall) {
    return;
  }
  if (run.id !== "bash") {
    sendBeam(wall);
    return;
  }
  if (rank > 1 && wall.side === hero.face) {
    wall.slide();
  }
}
