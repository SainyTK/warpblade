import { BURST, COUNTER, PERFECT_EVADE, RANK } from "../constants/duel";
import { EVADES } from "../constants/walk";
import { cue } from "../game/cue";
import { feat } from "../game/feat";
import { game, hero } from "../game/state";
import { sfx } from "../services/audio";
import { runRates } from "../store/meta";
import type { FoeBlow } from "../types/moves";
import { vfx } from "../vfx";
import { breakFoe } from "./duel";
import { form, kit } from "./form";
import { giveBurst, giveEnergy } from "./meters";
import { raiseRank } from "./rank";
import { type StartOptions, start } from "./run";

const HEAD = 34;
const CHEST = 18;

const evadeEvery = (): number => EVADES.every / runRates().evade;

/** spend an evade on a move of the kit's; a blow that meets its first moments is a perfect evade */
export function evade(id = "evade", options: StartOptions = {}): boolean {
  if (hero.evades < 1) {
    return false;
  }
  if (!start(id, options)) {
    return false;
  }
  hero.evades--;
  hero.evadeIn = Math.max(hero.evadeIn, evadeEvery());
  hero.slip = PERFECT_EVADE.window;
  return true;
}

export function tickEvades(dt: number): void {
  hero.slip = Math.max(0, hero.slip - dt);
  hero.opening = Math.max(0, hero.opening - dt);
  if (hero.evades >= EVADES.most) {
    return;
  }
  hero.evadeIn -= dt;
  if (hero.evadeIn <= 0) {
    hero.evades++;
    hero.evadeIn = evadeEvery();
  }
}

function slowWorld(seconds: number): void {
  game.slow = Math.max(game.slow, seconds);
}

export function perfectEvade(blow: FoeBlow): void {
  hero.slip = 0;
  hero.opening = PERFECT_EVADE.opening;
  hero.evades = Math.min(EVADES.most, hero.evades + PERFECT_EVADE.refund);
  giveEnergy(PERFECT_EVADE.energy);
  giveBurst(BURST.perfect);
  raiseRank(RANK.perfect);
  slowWorld(PERFECT_EVADE.slow);
  cue(hero.x, hero.y - HEAD, "perfect");
  sfx.perfect();
  feat({ kind: "perfectDodge" });
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp: form().look.ramp, radius: 44, life: 0.35, bend: 0.5 });
  kit().perfect?.(blow);
}

/** a gold blow turned back on the foe that threw it */
export function counterBlow(blow: FoeBlow, breaks: number, stagger: number): void {
  hero.inv = Math.max(hero.inv, COUNTER.safe);
  giveEnergy(COUNTER.energy);
  giveBurst(BURST.counter);
  raiseRank(RANK.counter);
  slowWorld(COUNTER.slow);
  cue(hero.x, hero.y - HEAD, "parry");
  sfx.parry();
  feat({ kind: "counter" });
  const side = Math.sign(blow.fromX - hero.x) || hero.face;
  vfx({
    kind: "ring",
    x: hero.x + side * 10,
    y: hero.y - CHEST,
    ramp: form().look.ramp,
    radius: 38,
    life: 0.3,
    bend: 0.7,
  });
  vfx({
    kind: "book",
    book: "burstHeavy",
    x: hero.x + side * 12,
    y: hero.y - CHEST,
    ramp: form().look.ramp,
    size: 46,
    life: 0.22,
  });
  if (blow.foe) {
    breakFoe(blow.foe, breaks, stagger);
  }
}
