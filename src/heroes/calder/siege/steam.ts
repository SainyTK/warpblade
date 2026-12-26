import { strikeAround, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { RAMPS, vfx } from "../../../vfx";

const STEAM = { power: 2, breaks: 1, push: 40, size: 64 } as const;
const CLOUD = { radius: 46, power: 1.3, breaks: 0.5, push: 70 } as const;

const chilled = (foe: Enemy): boolean => foe.chill > 0 || foe.frozen > 0;

export const bursts = (foe: Enemy, shell: string): boolean =>
  tech("ca_si_steam") > 0 && ((shell === "fire" && chilled(foe)) || (shell === "ice" && foe.burn > 0));

export function steam(foe: Enemy): void {
  Object.assign(foe, { chill: 0, frozen: 0, burn: 0 });
  const [x, y] = enemyCenter(foe);
  vfx({ kind: "book", book: "smoke", x, y, ramp: RAMPS.smoke, size: STEAM.size, life: 0.34 });
  vfx({ kind: "book", book: "burstHeavy", x, y, ramp: RAMPS.crystal, size: STEAM.size * 0.8, life: 0.18 });
  sfx.shatter(0.6);
  const { power, breaks, push } = STEAM;
  strikeFoe(foe, { power, breaks, push }, { kind: "core", move: "steam" });
  if (tech("ca_si_steam") < 2) {
    return;
  }
  vfx({ kind: "ring", x, y, ramp: RAMPS.crystal, radius: CLOUD.radius, life: 0.26, bend: 0.5 });
  strikeAround(
    x,
    y,
    CLOUD.radius,
    { power: CLOUD.power, breaks: CLOUD.breaks, push: CLOUD.push },
    { kind: "core", move: "steam", but: new Set([foe]) },
  );
}
