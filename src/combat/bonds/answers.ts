import { PACT_POWER } from "../../constants/pacts";
import { GROUND } from "../../constants/stage";
import { enemyCenter } from "../../game/enemies/enemy";
import { game, hero } from "../../game/state";
import { sfx } from "../../services/audio";
import { hasTrait } from "../../store/bonds";
import { RAMPS, vfx } from "../../vfx";
import { formRamp } from "../form";
import { strike, strikeAround } from "../strike";

const CHEST = 18;
const BLAZE_LIFE = 1.6;

function freezeAround(): void {
  const { radius, seconds } = PACT_POWER.frost;
  for (const e of game.enemies) {
    const [cx, cy] = enemyCenter(e);
    if (e.hp > 0 && e.rank === "minion" && Math.hypot(cx - hero.x, cy - hero.y + CHEST) <= radius) {
      e.frozen = Math.max(e.frozen, seconds);
    }
  }
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp: RAMPS.crystal, radius, life: 0.4, bend: 0.3 });
}

function burstAround(): void {
  const { radius, power, breaks } = PACT_POWER.mirror;
  strikeAround(
    hero.x,
    hero.y - CHEST,
    radius,
    { power, breaks, push: 150, weight: "heavy" },
    { kind: "core", move: "mirrorshard" },
  );
  vfx({ kind: "book", book: "shards", x: hero.x, y: hero.y - CHEST, ramp: formRamp(), size: radius * 2, life: 0.32 });
}

export function answerBurst(perfect: boolean): void {
  if (perfect && hasTrait("frostAnswer")) {
    freezeAround();
  }
  if (hasTrait("mirrorShard")) {
    burstAround();
  }
}

export function thunderStep(): void {
  if (!hasTrait("thunderStep")) {
    return;
  }
  const { half, height, power, breaks } = PACT_POWER.thunder;
  const { x, y } = hero;
  strike(
    [x - half, y - height, x + half, y],
    { power, breaks, stun: 0.3, weight: "heavy", around: true },
    { kind: "core", move: "thunderstep", fromX: x },
  );
  vfx({ kind: "line", x, y: y - height, toX: x, toY: y, width: half, ramp: RAMPS.gold, life: 0.18 });
  sfx.thunder();
}

export function afterHeavy(): void {
  if (!hasTrait("emberTrail") || !hero.ground) {
    return;
  }
  const { every, count } = PACT_POWER.ember;
  for (let i = 1; i <= count; i++) {
    const x = hero.x + hero.face * i * every * 1.6;
    game.blazes.push({ x, y: Math.min(GROUND, hero.y), life: BLAZE_LIFE, max: BLAZE_LIFE, tick: 0 });
  }
}
