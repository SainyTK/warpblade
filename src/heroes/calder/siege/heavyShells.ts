import { slam, strikeAround, strikeFoe, tech } from "../../../combat";
import { ignite } from "../../../game/enemies/burn";
import { enemyCenter } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import type { HitSpec, Landed, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { fired } from "../shared/fired";
import { plantCharge, setOffCharge } from "./charges";
import { applyShell, readyShells, shellRamp } from "./shells";

const SHELL_LEVEL = 2;
const STEP_LEVEL = 1;
const CRASH = { radius: 44, power: 2.4, push: 160 } as const;
const SHATTER = { power: 3, breaks: 2 } as const;
const PYRE = { radius: 40, power: 1.2, burn: 2 } as const;
const STEP_REACH = 2;

export const stepBlast = (hit: HitSpec, run: MoveRun | null): HitSpec => {
  if (run?.id !== "evade" || tech("ca_si_step") === 0) {
    return hit;
  }
  const [x0, y0, x1, y1] = hit.box;
  return { ...hit, box: [x0, y0, x1 * STEP_REACH, y1] };
};

export function crash(): void {
  const hits = strikeAround(
    hero.x,
    hero.y - 10,
    CRASH.radius,
    fired({ power: CRASH.power, breaks: 1, push: CRASH.push }),
    { kind: "heavy", move: "crash" },
  );
  applyShell(
    hits.map((h) => h.foe),
    SHELL_LEVEL,
  );
  slam(hero.x, hero.y, 64, shellRamp());
}

function shatter(hit: Landed): void {
  hit.foe.frozen = 0;
  const [x, y] = enemyCenter(hit.foe);
  vfx({ kind: "book", book: "shards", x, y, ramp: shellRamp("ice"), size: 60, life: 0.3 });
  strikeFoe(
    hit.foe,
    { power: SHATTER.power, breaks: SHATTER.breaks, weight: "crush" },
    { kind: "core", move: "shatter" },
  );
}

export function shellLanded(hit: Landed): void {
  setOffCharge(hit.foe, hit.move);
  if (hit.move === "evade" && tech("ca_si_step") > 1) {
    applyShell([hit.foe], STEP_LEVEL, readyShells());
  }
  if (hit.kind !== "heavy") {
    return;
  }
  if (hit.foe.frozen > 0 && tech("ca_si_ice") > 1 && !hit.killed) {
    shatter(hit);
  }
  if (hit.move === "cannon" && hero.run?.id === "cannon" && hero.run.n > 0) {
    applyShell([hit.foe], SHELL_LEVEL);
    plantCharge(hit.foe);
  }
}

export function pyre(hit: Landed): void {
  if (hit.foe.burn <= 0 || tech("ca_si_fire") < 2) {
    return;
  }
  const [x, y] = enemyCenter(hit.foe);
  vfx({ kind: "book", book: "flame", x, y, ramp: shellRamp("fire"), size: PYRE.radius * 2, life: 0.3 });
  const hits = strikeAround(
    x,
    y,
    PYRE.radius,
    { power: PYRE.power, breaks: 0.5, push: 60 },
    { kind: "core", move: "pyre", but: new Set([hit.foe]) },
  );
  for (const { foe } of hits) {
    ignite(foe, PYRE.burn);
  }
}
