import { SIDE_STYLE, SIDE_WARNING_SECONDS } from "../../constants/defense";
import { PAL } from "../../constants/palette";
import { RIFT_GATE } from "../../constants/riftGate";
import { GROUND } from "../../constants/stage";
import { FOE_HIT } from "../../constants/stageArc";
import { sfx } from "../../services/audio";
import type { DefenseSide } from "../../types/defense";
import type { Enemy } from "../../types/enemy";
import { levelAtSecond, secondsAt } from "../../utils/defenseClock";
import { bandXp, crowdDamage } from "../../utils/stageArc";
import { showBanner } from "../banners";
import { coop } from "../coopHooks";
import { createFloorRing } from "../effects/floorRing";
import { createGateFall, createGateFold } from "../effects/gateFall";
import { makeFoe } from "../enemies/enemy";
import { game, lights } from "../state";
import { shake } from "../world";
import { mendCrystal } from "./crystal";
import { type Defense, GATE_SIDES, type GateSide } from "./defense";
import { chargeCrystal } from "./surge";

const MIDDLE = GROUND - RIFT_GATE.height / 2;

export const openLiveSides = (run: Defense): DefenseSide[] =>
  run.fronts.open.filter((side) => !run.fronts.silenced.has(side));

export const standingGate = (run: Defense, side: DefenseSide): Enemy | null =>
  side === "west" || side === "east" ? (run.gates.get(side) ?? null) : null;

const pouring = (run: Defense): boolean => run.swarm !== null && run.swarm !== "poured";

function gateOpens(run: Defense, side: GateSide): boolean {
  if (run.end || run.fronts.silenced.has(side)) return false;
  return run.fronts.open.includes(side) || run.fronts.surging === side || pouring(run);
}

function raiseGate(run: Defense, side: GateSide): void {
  const level = levelAtSecond(run.elapsed);
  const soloHp = Math.max(1, Math.round(RIFT_GATE.hits * FOE_HIT * crowdDamage(level) * run.mods.hp));
  const x = side === "west" ? RIFT_GATE.inset : run.field.width - RIFT_GATE.inset;
  const gate = makeFoe(RIFT_GATE.type, x, GROUND, {
    hp: coop()?.scaleFoeHp("minion", soloHp) ?? soloHp,
    damage: 0,
    xp: bandXp(level, levelAtSecond(run.elapsed + secondsAt(RIFT_GATE.xpShare))),
  });
  gate.ax = x;
  gate.face = side === "west" ? 1 : -1;
  gate.armored = true;
  gate.pinned = Number.POSITIVE_INFINITY;
  run.gates.set(side, gate);
  game.enemies.unshift(gate);
  game.fx.push(createFloorRing(x, GROUND, 30, PAL.shadow, 0.6));
}

function foldGate(run: Defense, side: GateSide, gate: Enemy): void {
  run.gates.delete(side);
  game.enemies = game.enemies.filter((e) => e !== gate);
  game.fx.push(createGateFold(gate.x, gate.face, 1 - gate.hp / gate.max));
}

export function updateGates(run: Defense): void {
  for (const side of GATE_SIDES) {
    const gate = run.gates.get(side);
    const opens = gateOpens(run, side);
    if (opens && !gate) raiseGate(run, side);
    if (!opens && gate) foldGate(run, side, gate);
  }
}

function hastenNextWave(run: Defense): void {
  if (openLiveSides(run).length) return;
  const soonest = run.elapsed + SIDE_WARNING_SECONDS + RIFT_GATE.quietSeconds;
  run.fronts.turnAt = Math.min(run.fronts.turnAt, soonest);
}

export function breakGate(run: Defense, gate: Enemy): void {
  const side = GATE_SIDES.find((s) => run.gates.get(s) === gate);
  if (!side) return;
  run.gates.delete(side);
  run.fronts.silenced.add(side);
  mendCrystal(run, RIFT_GATE.mendShare);
  chargeCrystal(run, RIFT_GATE.charge);
  hastenNextWave(run);
  game.fx.push(createGateFall(gate.x, gate.face), createFloorRing(gate.x, GROUND, 80, PAL.shadow, 0.7));
  lights.add(gate.x, MIDDLE, 110, PAL.shadow[4], 1, 0.6);
  shake(RIFT_GATE.shake.time, RIFT_GATE.shake.amp);
  sfx.shatter(0.7);
  sfx.gate();
  showBanner(`${SIDE_STYLE[side].label} Rift gate broken`, RIFT_GATE.bannerSeconds, "threat");
}
