import type { Game } from "../load.ts";
import { thinker } from "./thinker.ts";
import type { Bot, Pad, Seen } from "./types.ts";

const REACTION = 0.17;
const WARD_REACH = 62;
const WORTH_A_WARD = 2;
const SWORD_REACH = 120;
const SKILL_ENERGY = 40;
const THROW_EVERY = 14;
const STAND_THINKS = 16;

interface Plan {
  throwIn: number;
  stood: number;
}

const plan: Plan = { throwIn: 0, stood: 0 };

function dance(game: Game, pad: Pad, seen: readonly Seen[]): boolean {
  const { hero, progress } = game.state;
  const kit = game.combat.own();
  const out = kit.swords.length;
  const near = seen[0];
  const threatened = seen.some((s) => s.gap < WARD_REACH && s.foe.duel.tell && s.foe.duel.tellFor > REACTION);
  const broken = seen.some((s) => s.gap < WARD_REACH && s.foe.duel.broken > 0);
  plan.throwIn--;
  if (broken || !near) {
    return false;
  }
  const held = progress.build.ascension === "k_threefold" ? 3 : 2;
  if (out >= held) {
    plan.stood++;
    if (hero.energy >= SKILL_ENERGY && !threatened) {
      pad.tap("skill");
      return true;
    }
    const patient = progress.build.ascension === "k_second" ? STAND_THINKS * 3 : STAND_THINKS;
    if (threatened || plan.stood > patient) {
      pad.tap("core");
      plan.stood = 0;
      plan.throwIn = THROW_EVERY;
      return true;
    }
    return false;
  }
  if (!threatened && plan.throwIn <= 0 && kit.anchors >= 1 && near.gap < SWORD_REACH && near.ahead && !hero.run) {
    pad.tap("core");
    return true;
  }
  return false;
}

function ward(game: Game, pad: Pad, seen: readonly Seen[]): boolean {
  const warding = game.state.hero.run?.id === "ward";
  const threat = seen.find((s) => s.gap < WARD_REACH && s.foe.duel.tell && s.foe.duel.tellFor > REACTION);
  const golds = seen.filter((s) => s.gap < WARD_REACH && s.ahead && s.foe.duel.tell === "gold").length;
  if (threat?.foe.duel.tell === "gold" && threat.ahead && threat.foe.duel.broken <= 0 && golds >= WORTH_A_WARD) {
    pad.walk(0);
    pad.hold("core", true);
    return true;
  }
  if (warding && threat?.foe.duel.tell !== "red") {
    pad.hold("core", false);
    return true;
  }
  pad.hold("core", false);
  return false;
}

export const kael: Bot = {
  name: "kael",
  start(seed) {
    Object.assign(plan, { throwIn: 0, stood: 0 });
    thinker.start?.(seed);
  },
  think(game, pad, seen) {
    const form = game.state.hero.form;
    if (form === "riftdancer" && dance(game, pad, seen)) {
      return;
    }
    if (form === "prism" && ward(game, pad, seen)) {
      return;
    }
    thinker.think(game, pad, seen);
  },
};
