import { FEEDBACK_EDGE } from "../constants/effectColors";
import { HERO_RIM } from "../constants/hitFeel";
import { blitRing } from "../engine/sprite";
import { heroSlot } from "../game/coopHooks";
import { enemyBox } from "../game/enemies/enemy";
import { skin } from "../game/hero/skin";
import { game, hero } from "../game/state";
import { heroBox } from "../game/world";
import type { SpriteImage } from "../types/sprite";
import { clamp } from "../utils/math";

interface Rim {
  level: number;
  at: number;
}

const rims = new Map<number, Rim>();

function nearBigFoe(): boolean {
  const [l, t, r, b] = heroBox();
  const reach = HERO_RIM.reach;
  return game.enemies.some((e) => {
    if (e.rank === "minion" || e.hp <= 0) return false;
    const [el, et, er, eb] = enemyBox(e);
    return l - reach < er && r + reach > el && t - reach < eb && b + reach > et;
  });
}

function rimLevel(): number {
  const slot = heroSlot();
  const rim = rims.get(slot) ?? { level: 0, at: game.t };
  const dt = clamp(game.t - rim.at, 0, HERO_RIM.fadeOut);
  const near = hero.state !== "dead" && nearBigFoe();
  rim.level = near ? Math.min(1, rim.level + dt / HERO_RIM.fadeIn) : Math.max(0, rim.level - dt / HERO_RIM.fadeOut);
  rim.at = game.t;
  rims.set(slot, rim);
  return rim.level;
}

export function drawHeroRim(sprite: SpriteImage, shown: number, struck: boolean): void {
  const level = rimLevel();
  if (level <= 0 || shown <= 0 || struck) return;
  const flip = hero.face < 0;
  blitRing(sprite, hero.x, hero.y, flip, 2, () => FEEDBACK_EDGE, level);
  blitRing(sprite, hero.x, hero.y, flip, 1, () => skin.ramp[4], level);
}
