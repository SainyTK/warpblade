import type { Game } from "../load.ts";
import type { Bot, Pad, Seen } from "./types.ts";

const REACH = 40;
const THREAT = 58;
const CROWD = 3;
const REACTION = 0.17;
const RED_LEAD = 0.28;
const LUNGE_AT = 4;
const ROSES_TO_BLOOM = 6;
const MAESTRA_LUNGE_AT = 7;
const SKILL_ENERGY = 40;
const CHALLENGE_ENERGY = 35;
const FLYER_LIFT = 34;
const STRIKE_GAP = 34;
const AIR_LIFT = 10;
const FAN_LIFT = 80;
const RIVAL_SIGHT = 120;
const RIVAL_FAR = 80;
const FAR_LUNGE = { least: 40, most: 150, tempo: 3 } as const;

// biome-ignore lint/suspicious/noExplicitAny: a live foe from the game
type Foe = any;

const toward = (s: Seen, face: number): number => (s.ahead ? face : -face);

const telling = (foe: Foe, color: string): boolean =>
  foe.duel.tell === color && foe.duel.tellFor > REACTION && foe.duel.broken <= 0;

const formOf = (game: Game): string => game.state.hero.form;

const rivalOf = (game: Game): Foe | null => {
  const rival = game.combat.own().rival;
  return rival && rival.hp > 0 ? rival : null;
};

function aboutToStrike(game: Game, s: Seen): boolean {
  const { hero } = game.state;
  const facing = Math.sign(hero.x - s.foe.x) === s.foe.face;
  return s.ahead && facing && s.foe.state !== "wind" && s.gap <= STRIKE_GAP;
}

function answer(game: Game, pad: Pad, seen: readonly Seen[]): boolean {
  const { hero } = game.state;
  const near = seen.filter((s) => s.gap < THREAT);
  const rival = rivalOf(game);
  const red = near.find((s) => telling(s.foe, "red"));
  if (red && red.foe === rival && aboutToStrike(game, red)) {
    pad.walk(0);
    pad.tap("core");
    return true;
  }
  if (red && red.foe.duel.tellFor > RED_LEAD) {
    pad.walk(-toward(red, hero.face));
    pad.tap("evade");
    return true;
  }
  const gold = near.find((s) => telling(s.foe, "gold"));
  if (!gold || !aboutToStrike(game, gold)) {
    return false;
  }
  pad.walk(0);
  pad.tap("core");
  return true;
}

function choose(pad: Pad, foe: Foe): void {
  const breakable = foe.duel.breakMax > 0 && foe.duel.breakLeft > 1;
  pad.tap(breakable && !foe.fodder ? "light" : "heavy");
}

function thrustOrWait(game: Game, pad: Pad): void {
  const run = game.state.hero.run;
  const lit = game.combat.kit().gauge().lit;
  if (!run || run.def.button !== "light" || lit || run.t > run.def.time - 0.06) {
    pad.tap("light");
  }
}

function roseCount(game: Game): number {
  const roses: Map<unknown, number> | undefined = game.combat.own().roses;
  return roses ? [...roses.values()].reduce((sum, n) => sum + n, 0) : 0;
}

function wantsHeavy(game: Game, near: Seen, tempo: number): boolean {
  const form = formOf(game);
  if (form === "rosemaestra") {
    const turnBlooms = game.state.progress.build.techniques.ce_m_carousel > 0;
    const turned = !turnBlooms || game.state.hero.run?.id === "turnOn";
    return turned && (roseCount(game) >= ROSES_TO_BLOOM || tempo >= MAESTRA_LUNGE_AT);
  }
  if (form === "champion") {
    return tempo >= LUNGE_AT && near.foe === rivalOf(game);
  }
  return tempo >= LUNGE_AT && !near.foe.fodder;
}

function championMove(game: Game, pad: Pad, seen: readonly Seen[]): boolean {
  const { hero } = game.state;
  const rival = rivalOf(game);
  if (!rival) {
    const worthy = seen.find((s) => s.ahead && s.gap < RIVAL_SIGHT && !s.foe.fodder);
    if (worthy) {
      pad.tap("core");
      return true;
    }
    return false;
  }
  const mine = seen.find((s) => s.foe === rival);
  if (!mine) {
    return false;
  }
  const far = mine.gap > RIVAL_FAR || mine.lift > FLYER_LIFT;
  if (far && hero.energy >= CHALLENGE_ENERGY && mine.gap < RIVAL_SIGHT * 2) {
    pad.tap("skill");
    return true;
  }
  const tempo = game.combat.own().tempo ?? 0;
  if (mine.ahead && mine.gap > FAR_LUNGE.least && mine.gap < FAR_LUNGE.most && tempo >= FAR_LUNGE.tempo) {
    pad.walk(0);
    pad.tap("heavy");
    return true;
  }
  return false;
}

function useSkill(game: Game, near: Seen, crowd: number, flyer: boolean): boolean {
  if (formOf(game) === "champion") {
    return false;
  }
  return game.state.hero.energy >= SKILL_ENERGY && (crowd >= CROWD || flyer || near.foe.rank !== "minion");
}

function useBurst(game: Game, near: Seen, crowd: number): boolean {
  if (!game.combat.burstReady()) {
    return false;
  }
  if (formOf(game) === "champion") {
    return near.foe === rivalOf(game) && (near.foe.rank !== "minion" || near.foe.elite);
  }
  return crowd >= CROWD + 1 || near.foe.rank !== "minion";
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
  if (useBurst(game, near, crowd)) {
    pad.tap("burst");
    return;
  }
  if (useSkill(game, near, crowd, flyer)) {
    pad.tap("skill");
    return;
  }
  if (wantsHeavy(game, near, tempo)) {
    pad.tap("heavy");
    return;
  }
  thrustOrWait(game, pad);
}

function pickTarget(game: Game, seen: readonly Seen[]): Seen {
  const broken = seen.find((s) => s.foe.duel.broken > 0 && s.gap < 90);
  const rival = rivalOf(game);
  const mine = rival ? seen.find((s) => s.foe === rival && s.gap < RIVAL_SIGHT) : undefined;
  return broken ?? mine ?? seen[0];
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
    if (!seen[0]) {
      pad.walk(0);
      return;
    }
    if (answer(game, pad, seen)) {
      return;
    }
    if (formOf(game) === "champion" && championMove(game, pad, seen)) {
      return;
    }
    const crowd = seen.filter((s) => s.gap < 60).length;
    const flyer = seen.some((s) => s.gap < 70 && s.lift > FLYER_LIFT);
    const target = pickTarget(game, seen);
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
