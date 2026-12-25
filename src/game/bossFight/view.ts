import { BOSS_PHASES, BOSS_POISE, ENRAGE_AFTER } from "../../constants/bossFight";
import type { BossBar, BossCard } from "../../types/bossFight";
import type { CalloutWord } from "../../types/callout";
import type { Enemy } from "../../types/enemy";
import { isReeling } from "../enemies/reel";
import { bossUntouchable, currentBossFight } from "./fight";

export function bossBarView(e: Enemy): BossBar | null {
  const f = currentBossFight();
  if (!f || f.boss !== e) return null;
  const limit = ENRAGE_AFTER[f.kind];
  return {
    marks: [BOSS_PHASES.second, BOSS_PHASES.third],
    phase: f.phase,
    shielded: bossUntouchable(e),
    poise: f.poise.fill,
    broken: f.poise.broken > 0,
    reeling: isReeling(e),
    enrageIn: f.enraged ? 0 : limit === null ? null : Math.max(0, limit - f.clock),
  };
}

export function bossCardView(): BossCard | null {
  const f = currentBossFight();
  return f && f.cardLeft > 0 ? f.card : null;
}

export function miniLight(e: Enemy): number | null {
  const f = currentBossFight();
  return f && f.boss === e && f.kind === "mini" ? f.profile.light : null;
}

export function bossStagger(e: Enemy): { age: number; left: number } | null {
  const f = currentBossFight();
  if (!f || f.boss !== e) return null;
  const { broken, shown } = f.poise;
  if (broken <= 0 && shown <= 0) return null;
  return { age: BOSS_POISE.shown - shown, left: Math.max(shown, Math.min(broken, e.stun)) };
}

export function bossOpen(e: Enemy): CalloutWord | null {
  const f = currentBossFight();
  if (!f || f.boss !== e || !f.opening) return null;
  const { left, total } = f.opening;
  return { word: "OPEN", ink: f.profile.light, age: total - left, left };
}
