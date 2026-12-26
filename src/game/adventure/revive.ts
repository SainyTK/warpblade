import { REVIVE } from "../../constants/defense";
import { PAL } from "../../constants/palette";
import { GROUND } from "../../constants/stage";
import { sfx } from "../../services/audio";
import { runRates } from "../../store/meta";
import { reviveSeconds } from "../../utils/defenseClock";
import { heroSlot } from "../coopHooks";
import { createFloorRing } from "../effects/floorRing";
import { endRun } from "../runEnd";
import { rememberPerSeat } from "../seatMemory";
import { game, hero, lights, progress } from "../state";
import { damageCrystal } from "./crystal";
import { defense } from "./defense";

const RISE_OFFSETS = [0, 14, -14, 28] as const;
let falls = 0;

rememberPerSeat({
  save: () => falls,
  load(saved) {
    falls = saved as number;
  },
  fresh: () => 0,
});

export function resetFalls(): void {
  falls = 0;
}

export function placeHero(x: number): void {
  Object.assign(hero, { x, y: GROUND, vx: 0, vy: 0, ground: true, run: null });
}

function payForFall(): void {
  const cost = defense?.leg?.fallCost ?? 0;
  if (defense && cost > 0) damageCrystal(defense.crystal.max * cost, 1);
}

function rise(x: number): void {
  falls++;
  payForFall();
  placeHero(x + (RISE_OFFSETS[heroSlot()] ?? 0));
  Object.assign(hero, { hp: progress.stats.hp, inv: REVIVE.guardSeconds, st: 0 });
  hero.state = "idle";
  game.fx.push(createFloorRing(hero.x, GROUND, 36, PAL.crystal, 0.7));
  lights.add(hero.x, GROUND - 18, 70, PAL.crystal[4], 0.9, 0.8);
  sfx.levelUp();
}

const liesFor = (): number => reviveSeconds(falls) * runRates().revive;

export const reviveLeft = (): number | null =>
  defense && !defense.end && hero.state === "dead" ? Math.max(0, liesFor() - hero.st) : null;

export function heroLiesFallen(seconds: number): void {
  const run = defense;
  if (!run) {
    if (hero.st >= seconds) endRun("fallen");
    return;
  }
  if (run.end) return;
  if (hero.st >= liesFor()) rise(run.crystal.x);
}
