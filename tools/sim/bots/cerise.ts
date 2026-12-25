import type { Game } from "../load.ts";
import type { Bot, Pad, Seen } from "./types.ts";

const REACH = 40;
const THREAT = 58;
const CROWD = 3;
const REACTION = 0.17;
const RED_LEAD = 0.28;
const LUNGE_AT = 4;
const SKILL_ENERGY = 40;
const FLYER_LIFT = 34;
const STRIKE_GAP = 34;
const AIR_LIFT = 10;
const FAN_LIFT = 80;

const toward = (s: Seen, face: number): number => (s.ahead ? face : -face);

// biome-ignore lint/suspicious/noExplicitAny: a live foe from the game
const telling = (foe: any, color: string): boolean =>
  foe.duel.tell === color && foe.duel.tellFor > REACTION && foe.duel.broken <= 0;

function answer(game: Game, pad: Pad, seen: readonly Seen[]): boolean {
  const { hero } = game.state;
  const near = seen.filter((s) => s.gap < THREAT);
  const red = near.find((s) => telling(s.foe, "red"));
  if (red && red.foe.duel.tellFor > RED_LEAD) {
    pad.walk(-toward(red, hero.face));
    pad.tap("evade");
    return true;
  }
  const gold = near.find((s) => telling(s.foe, "gold"));
  if (!gold) {
    return false;
  }
  const facing = Math.sign(hero.x - gold.foe.x) === gold.foe.face;
  if (!gold.ahead || gold.foe.state === "wind" || gold.gap > STRIKE_GAP || !facing) {
    return false;
  }
  pad.walk(0);
  pad.tap("core");
  return true;
}

// biome-ignore lint/suspicious/noExplicitAny: a live foe from the game
function choose(pad: Pad, foe: any): void {
  const breakable = foe.duel.breakMax > 0 && foe.duel.breakLeft > 1;
  pad.tap(breakable && foe.rank !== "minion" ? "light" : foe.fodder ? "heavy" : breakable ? "light" : "heavy");
}

function thrustOrWait(game: Game, pad: Pad): void {
  const { hero } = game.state;
  const run = hero.run;
  const lit = game.combat.kit().gauge().lit;
  if (!run || run.def.button !== "light" || lit || run.t > run.def.time - 0.06) {
    pad.tap("light");
  }
}

function fight(game: Game, pad: Pad, near: Seen, crowd: number, flyer: boolean): void {
  const { hero } = game.state;
  const duel = near.foe.duel;
  const tempo = game.combat.own().tempo ?? 0;
  if (!hero.ground && near.lift > AIR_LIFT && near.ahead) {
    pad.tap("heavy");
    return;
  }
  if (duel.broken > 0 || duel.steel > 0 || hero.opening > 0) {
    pad.tap("heavy");
    return;
  }
  if (game.combat.burstReady() && (crowd >= CROWD + 1 || near.foe.rank !== "minion")) {
    pad.tap("burst");
    return;
  }
  if (hero.energy >= SKILL_ENERGY && (crowd >= CROWD || flyer || near.foe.rank !== "minion")) {
    pad.tap("skill");
    return;
  }
  if (tempo >= LUNGE_AT && !near.foe.fodder) {
    pad.tap("heavy");
    return;
  }
  thrustOrWait(game, pad);
}

export const cerise: Bot = {
  name: "cerise",
  think(game, pad, seen) {
    const { hero } = game.state;
    const run = hero.run;
    if (run?.id === "finale") {
      if (game.combat.kit().gauge().lit) {
        pad.tap("light");
      }
      return;
    }
    if (run?.id === "parried") {
      const met = game.combat.own().met;
      if (met) {
        choose(pad, met);
      }
      return;
    }
    const near = seen[0];
    if (!near) {
      pad.walk(0);
      return;
    }
    if (answer(game, pad, seen)) {
      return;
    }
    const crowd = seen.filter((s) => s.gap < 60).length;
    const flyer = seen.some((s) => s.gap < 70 && s.lift > FLYER_LIFT);
    const broken = seen.find((s) => s.foe.duel.broken > 0 && s.gap < 90);
    const target = broken ?? near;
    if (target.gap > REACH) {
      pad.walk(toward(target, hero.face));
      return;
    }
    pad.walk(target.ahead ? 0 : toward(target, hero.face));
    if (target.lift > FLYER_LIFT && hero.ground && (hero.energy < SKILL_ENERGY || target.lift > FAN_LIFT)) {
      pad.tap("jump");
      return;
    }
    fight(game, pad, target, crowd, flyer);
  },
};
