import { OPENED, REELING } from "../../constants/combat";
import { SPARKS } from "../../constants/palette";
import { REEL_LOOK } from "../../constants/reelLook";
import { sfx } from "../../services/audio";
import type { Enemy } from "../../types/enemy";
import { PK } from "../../types/particle";
import { feat } from "../feat";
import { fxRng, game, hero, particles } from "../state";
import { hitStop, shake } from "../world";
import { enemyBox, enemyCenter } from "./enemy";
import { kindOf } from "./kinds";

const NEVER_REELS = new Set(["unblinking"]);

export const isReeling = (e: Enemy): boolean => e.reel > 0;

const mayReel = (e: Enemy): boolean => !NEVER_REELS.has(e.type) && e.hp > 0 && e.reel <= 0 && e.reelLock <= 0;

function burst(e: Enemy): void {
  const [cx, cy] = enemyCenter(e);
  const away = Math.sign(cx - hero.x) || e.face;
  for (let i = 0; i < REEL_LOOK.strikeSparks; i++) {
    const a = (away > 0 ? 0 : Math.PI) + fxRng.range(-1.2, 1.2);
    const speed = fxRng.range(90, 260);
    particles.spawn(PK.SPARK, cx, cy, Math.cos(a) * speed, Math.sin(a) * speed - 40, fxRng.range(0.2, 0.45), {
      sparks: SPARKS.hot,
    });
  }
}

function openMinion(e: Enemy): void {
  Object.assign(e, { state: kindOf(e.type).rest, st: 0, vx: 0 });
  e.reel = OPENED;
  e.stagger = Math.max(e.stagger, OPENED);
}

function openBigFoe(e: Enemy): void {
  e.reel = REELING.duration;
  e.cd = Math.max(e.cd, REELING.reel);
}

export function reelFoe(e: Enemy | null): void {
  if (!e || !mayReel(e)) return;
  if (e.rank === "minion") openMinion(e);
  else openBigFoe(e);
  e.flash = Math.max(e.flash, REEL_LOOK.flash);
  burst(e);
  shake(REEL_LOOK.shake, REEL_LOOK.shakeAmp);
  if (game.freeze <= 0) hitStop(REEL_LOOK.hitStop);
  sfx.shatter(REEL_LOOK.pitch);
  if (e.rank !== "minion") feat({ kind: "reel" });
}

export function tickReel(e: Enemy, dt: number): void {
  if (e.reel > 0) {
    e.reel -= dt;
    if (e.reel <= 0) {
      e.reel = 0;
      e.reelLock = REELING.lockout;
    }
    return;
  }
  e.reelLock = Math.max(0, e.reelLock - dt);
}

export function reelTaken(e: Enemy, before: number, after: number, loud: boolean): number {
  if (!loud || !isReeling(e) || after > before) return after;
  return after * REELING.taken;
}

export const reelPoise = (e: Enemy): number => (isReeling(e) ? REELING.poise : 1);

export function reelSparks(e: Enemy, fromX: number | undefined): void {
  if (!isReeling(e)) return;
  const [cx, cy] = enemyCenter(e);
  const side = Math.sign((fromX ?? hero.x) - cx) || -e.face;
  const [left, , right] = enemyBox(e);
  const x = side > 0 ? right : left;
  for (let i = 0; i < REEL_LOOK.hitSparks; i++) {
    const a = (side > 0 ? Math.PI : 0) + fxRng.range(-0.9, 0.9);
    const speed = fxRng.range(80, 200);
    particles.spawn(PK.SPARK, x, cy, Math.cos(a) * speed, Math.sin(a) * speed - 30, fxRng.range(0.15, 0.3), {
      sparks: SPARKS.hot,
    });
  }
}
