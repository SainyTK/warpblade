import { meetBlow, sufferBlow } from "../combat";
import { HURT_INVULN } from "../constants/combat";
import { sfx } from "../services/audio";
import type { Enemy } from "../types/enemy";
import type { FoeBlow } from "../types/moves";
import { RAMPS, vfx } from "../vfx";
import { strikeCrystal } from "./adventure";
import { showBanner } from "./banners";
import { foeBlowing } from "./blower";
import { coop, heroSlot } from "./coopHooks";
import { strikeDecoy } from "./decoys";
import { kindOf } from "./enemies/kinds";
import { actingBody, actingTell } from "./foeFx";
import { noteHurt } from "./heavyShake";
import { loseHitCount } from "./hitCount";
import { character, game, hero, progress } from "./state";
import { hitStop, shake } from "./world";

const KNOCK = { x: 150, y: -170 } as const;
const HURT_STOP = 0.07;
const CHEST = 17;

/** a foe at rest that only brushes the hero does no harm: its attacks do */
const brushes = (foe: Enemy | null): boolean =>
  foe !== null && foe === actingBody() && foe.state === kindOf(foe.type).rest;

function readBlow(damage: number, fromX: number, foe: Enemy | null): FoeBlow {
  const shot = foe === null || foe !== actingBody();
  return { damage, fromX, foe, shot, red: (actingTell() ?? foe?.duel.tell) === "red" };
}

function fall(): void {
  hero.hp = 0;
  Object.assign(hero, { state: "dead", st: 0, run: null });
  sfx.defeat();
  showBanner(`${coop() ? `P${heroSlot() + 1}` : character.name} has fallen`, 2, "alarm");
}

export function hurtHero(damage: number, fromX: number): void {
  const foe = foeBlowing(fromX);
  if (strikeCrystal(damage) || strikeDecoy(damage, foe) || hero.state === "dead" || brushes(foe)) {
    return;
  }
  const outcome = meetBlow(readBlow(damage, fromX, foe));
  if (outcome.share === 0) {
    return;
  }
  const taken = Math.max(1, Math.round(damage * outcome.share));
  hero.hp = Math.max(0, hero.hp - taken);
  noteHurt(taken, progress.stats.hp);
  loseHitCount();
  const knocks = "knocks" in outcome && outcome.knocks;
  sufferBlow(taken, knocks);
  hero.inv = HURT_INVULN;
  const away = Math.sign(hero.x - fromX) || -hero.face;
  if (knocks || hero.hp <= 0) {
    Object.assign(hero, { vx: away * KNOCK.x, vy: KNOCK.y, ground: false, state: "hurt", st: 0 });
  }
  vfx({ kind: "book", book: "burstHeavy", x: hero.x, y: hero.y - CHEST, ramp: RAMPS.danger, size: 34, life: 0.16 });
  hitStop(HURT_STOP);
  shake(0.25, 2.5);
  sfx.hurt();
  if (hero.hp <= 0) {
    game.freeze = Math.max(game.freeze, 0.12);
    fall();
  }
}
