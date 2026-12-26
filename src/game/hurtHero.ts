import { catchFall, meetBlow, softened, sufferBlow } from "../combat";
import { HURT_INVULN } from "../constants/combat";
import { HEAVIEST_BLOW } from "../constants/duel";
import { sfx } from "../services/audio";
import { runRates } from "../store/meta";
import type { Enemy } from "../types/enemy";
import type { FoeBlow } from "../types/moves";
import { RAMPS, vfx } from "../vfx";
import { strikeCrystal } from "./adventure";
import { showBanner } from "./banners";
import { foeBlowing } from "./blower";
import { coop, heroSlot } from "./coopHooks";
import { strikeDecoy } from "./decoys";
import { actingBody, actingTell } from "./foeFx";
import { noteHurt } from "./heavyShake";
import { loseHitCount } from "./hitCount";
import { character, game, hero, progress } from "./state";
import { hitStop, shake } from "./world";

const KNOCK = { x: 150, y: -170 } as const;
const HURT_STOP = 0.07;
const CHEST = 17;

const brushes = (foe: Enemy | null): boolean => foe !== null && foe === actingBody() && foe.duel.tell === null;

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
  if (brushes(foe) || strikeCrystal(damage) || strikeDecoy(damage, foe) || hero.state === "dead") {
    return;
  }
  const outcome = meetBlow(readBlow(damage, fromX, foe));
  if (outcome.share === 0) {
    return;
  }
  const felt = Math.min(damage * runRates().taken, progress.stats.hp * HEAVIEST_BLOW) * outcome.share;
  const taken = Math.max(1, Math.round(softened(felt)));
  hero.hp = Math.max(0, hero.hp - taken);
  if (hero.hp <= 0 && catchFall()) {
    return;
  }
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
