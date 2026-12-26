import { tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { MoveRun } from "../../../types/moves";
import { chestY, muzzleX } from "../shared/aim";
import { fired } from "../shared/fired";
import { roundPower, takeRound } from "../shared/rounds";
import { fireShot, muzzleAt } from "../shared/shot";
import { gunshot } from "../shared/sounds";

const AHEAD = { reach: 200, half: 6, power: 1.1, push: 40 } as const;
const DOWN = { reach: 130, half: 9 } as const;
const DUMP_POWER = 0.6;
export const HOT_STAB = 2;
export const PLAIN_STAB = 1;

export function fireAhead(): void {
  const round = takeRound();
  if (!round) {
    return;
  }
  fireShot({
    x: muzzleX(),
    y: chestY(),
    dx: hero.face,
    dy: 0,
    reach: AHEAD.reach,
    half: AHEAD.half,
    blow: fired({ power: AHEAD.power, breaks: 0, push: AHEAD.push }),
    kind: "core",
    move: "shot",
    power: roundPower(round),
    pierce: round === "hot",
  });
  gunshot();
}

export function fireDown(): void {
  const round = takeRound();
  if (!round) {
    return;
  }
  fireShot({
    x: hero.x,
    y: hero.y - 4,
    dx: 0,
    dy: 1,
    reach: DOWN.reach,
    half: DOWN.half,
    blow: fired({ power: AHEAD.power, breaks: 0, push: 0 }),
    kind: "core",
    move: "shot",
    power: roundPower(round),
    pierce: round === "hot",
  });
  gunshot(1.05);
  if (tech("ca_recoil") > 1) {
    hero.jumps = 0;
  }
}

export function stabFire(run: MoveRun): void {
  if (run.n === 0) {
    return;
  }
  if (tech("ca_stab") > 1 && run.held) {
    let extra = 0;
    while (takeRound()) {
      extra++;
    }
    run.power = 1 + extra * DUMP_POWER;
  }
  muzzleAt(muzzleX(34), chestY() + 2, hero.face, 0, run.power > 1 ? 44 : 30);
  gunshot(run.power > 1 ? 0.7 : 0.9);
}

export function spendStabRound(run: MoveRun): void {
  const round = takeRound();
  run.n = round === "hot" ? HOT_STAB : round ? PLAIN_STAB : 0;
}
