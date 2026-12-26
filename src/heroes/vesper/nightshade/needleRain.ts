import { tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { MoveRun } from "../../../types/moves";
import { throwDaggers } from "./daggers";

const NEEDLE = { power: 0.9, breaks: 1 } as const;
const DOWN: readonly number[] = [-58, -90, -122];

export function vanishInAir(run: MoveRun): void {
  if (hero.ground || tech("ve_ns_rain") === 0) {
    return;
  }
  throwDaggers(
    run,
    DOWN.map((angle) => ({ ...NEEDLE, angle })),
  );
  if (tech("ve_ns_rain") > 1) {
    Object.assign(hero, { jumps: 0, airBlows: 0 });
  }
}
