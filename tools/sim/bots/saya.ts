import type { Game } from "../load.ts";
import type { Bot, Pad, Seen } from "./types.ts";

const GLINT: Record<string, { at: number; span: number }> = {
  base: { at: 0.5, span: 0.18 },
  petalblade: { at: 0.5, span: 0.18 },
  ronin: { at: 0.28, span: 0.12 },
};
const LINE = 130;
const ROOM = 22;
const THREAT = 66;
const REACTION = 0.17;
const RED_LEAD = 0.28;
const STANCES = new Set(["stance", "airStance"]);

// biome-ignore lint/suspicious/noExplicitAny: the kit's own state, read the way a player reads the HUD
type Own = any;

const toward = (s: Seen, face: number): number => (s.ahead ? face : -face);
const inLine = (s: Seen): boolean => s.ahead && s.gap < LINE;
const aloft = (game: Game, s: Seen): boolean => game.enemies.enemyBox(s.foe)[3] < game.state.hero.y - 24;
const big = (s: Seen): boolean => s.foe.rank !== "minion" || s.foe.elite;

function woundCount(own: Own): { foes: number; total: number; big: boolean } {
  let foes = 0;
  let total = 0;
  let onBig = false;
  for (const [foe, wound] of own.wounds ?? new Map()) {
    if (foe.hp > 0) {
      foes++;
      total += wound.count;
      onBig ||= foe.rank !== "minion";
    }
  }
  return { foes, total, big: onBig };
}

function letGo(pad: Pad): void {
  pad.hold("light", false);
}

function stillness(pad: Pad, own: Own, seen: readonly Seen[], face: number): boolean {
  if (!own.still) {
    return false;
  }
  const near = seen[0];
  if (own.still.cuts.length >= 4 || !near) {
    pad.tap("heavy");
    return true;
  }
  pad.walk(toward(near, face));
  pad.tap("light");
  return true;
}

function answer(game: Game, pad: Pad, own: Own, seen: readonly Seen[], stance: boolean): boolean {
  const { hero } = game.state;
  const threat = seen.find((s) => s.foe.duel.tell && s.foe.duel.tellFor > REACTION && s.gap < THREAT && s.foe.duel.broken <= 0);
  if (!threat) {
    return false;
  }
  if (threat.foe.duel.tell === "red") {
    if (threat.foe.duel.tellFor > RED_LEAD) {
      letGo(pad);
      pad.walk(-toward(threat, hero.face));
      pad.tap(own.flowIn > 0 || hero.form === "ronin" ? "evade" : "core");
    }
    return true;
  }
  if (stance && hero.form === "ronin") {
    return false;
  }
  if (hero.form !== "ronin" && own.flowIn <= 0) {
    letGo(pad);
    pad.walk(toward(threat, hero.face));
    pad.tap("core");
    return true;
  }
  if (threat.foe.duel.tellFor > RED_LEAD) {
    letGo(pad);
    pad.walk(-toward(threat, hero.face));
    pad.tap("evade");
    return true;
  }
  return false;
}

function holdStance(game: Game, pad: Pad, glint: { at: number; span: number }): boolean {
  const run = game.state.hero.run;
  if (!run || !STANCES.has(run.id)) {
    return false;
  }
  pad.walk(0);
  if (run.t >= glint.at + 0.015) {
    letGo(pad);
  }
  return true;
}

function spend(game: Game, pad: Pad, own: Own, seen: readonly Seen[], target: Seen): boolean {
  const { hero } = game.state;
  const crowd = seen.filter((s) => s.gap < 70).length;
  if (game.combat.burstReady() && (crowd >= 4 || (big(target) && target.gap < 80))) {
    pad.tap("burst");
    return true;
  }
  const wounds = woundCount(own);
  const want = hero.form === "petalblade" ? 7 : 3;
  if (wounds.foes > 0 && (wounds.total >= want || wounds.big || !seen.some(inLine))) {
    pad.tap("heavy");
    return true;
  }
  if (hero.energy >= 40 && (crowd >= 3 || (hero.form === "ronin" && big(target)))) {
    pad.tap("skill");
    return true;
  }
  if ((own.ready > 0 || own.thunder > 0 || own.chainLeft > 0) && inLine(target)) {
    pad.tap("light");
    return true;
  }
  if (own.focus > 0 && inLine(target) && (big(target) || target.foe.duel.steel > 0)) {
    pad.hold("down", true);
    pad.tap("light");
    return true;
  }
  return false;
}

/** stands at the right distance, lets go on the glint, steps through gold, sheathes when the wounds pile up */
export const saya: Bot = {
  name: "saya",
  think(game, pad, seen) {
    const { hero } = game.state;
    const own: Own = game.combat.own();
    const glint = GLINT[hero.form] ?? GLINT.base;
    pad.hold("down", false);
    const near = seen[0];
    if (!near) {
      letGo(pad);
      pad.walk(0);
      return;
    }
    if (stillness(pad, own, seen, hero.face)) {
      return;
    }
    const stance = Boolean(hero.run && STANCES.has(hero.run.id));
    if (!stance && game.input.isHeld("light")) {
      letGo(pad);
    }
    if (answer(game, pad, own, seen, stance)) {
      return;
    }
    if (own.chainLeft > 0) {
      letGo(pad);
      pad.walk(toward(near, hero.face));
      pad.tap("light");
      return;
    }
    const broken = seen.find((s) => s.foe.duel.broken > 0 && s.gap < 100);
    if (broken) {
      letGo(pad);
      pad.walk(broken.gap > 28 || !broken.ahead ? toward(broken, hero.face) : 0);
      if (broken.gap <= 28 && broken.ahead) {
        pad.tap("heavy");
      }
      return;
    }
    if (holdStance(game, pad, glint)) {
      return;
    }
    const target = near;
    if (spend(game, pad, own, seen, target)) {
      return;
    }
    if (aloft(game, target)) {
      if (hero.ground) {
        pad.walk(toward(target, hero.face));
        pad.tap("jump");
        return;
      }
      pad.hold("light", true);
      return;
    }
    if (!target.ahead) {
      pad.walk(toward(target, hero.face));
      return;
    }
    if (target.gap > LINE - 10) {
      pad.walk(hero.face);
      return;
    }
    const crowded = seen.filter((s) => s.gap < ROOM && s.foe.duel.tell).length;
    if (crowded >= 2) {
      pad.walk(0);
      pad.tap("light");
      return;
    }
    pad.walk(0);
    pad.hold("light", true);
  },
};
