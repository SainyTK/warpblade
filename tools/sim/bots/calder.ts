import type { Game } from "../load.ts";
import type { Bot, Pad, Seen } from "./types.ts";

const CLOSE = 30;
const THREAT = 62;
const REACTION = 0.17;
const RED_LEAD = 0.3;
const SHOT_REACH = 190;
const TRIGGER_WINDOW = 0.12;
const SPOT_HALF = 0.05;

const toward = (s: Seen, face: number): number => (s.ahead ? face : -face);

// biome-ignore lint/suspicious/noExplicitAny: the kit's own state, read the way the HUD shows it
type Own = any;

interface Memory {
  last: string;
  enders: number;
}

const memory: Memory = { last: "", enders: 0 };

function tap(pad: Pad, action: string): void {
  pad.tap(action);
  memory.last = action;
}

function answerThreat(game: Game, pad: Pad, seen: readonly Seen[], face: number, own: Own): boolean {
  const threat = seen.find(
    (s) => s.foe.duel.tell && s.foe.duel.tellFor > REACTION && s.gap < THREAT && s.foe.duel.broken <= 0,
  );
  if (!threat) {
    return false;
  }
  const form = game.state.hero.form;
  if (threat.foe.duel.tell === "red") {
    if (threat.foe.duel.tellFor > RED_LEAD) {
      pad.walk(0);
      tap(pad, "evade");
    }
    return true;
  }
  if (form === "siege" && threat.ahead && own.rounds > 0 && game.state.hero.run?.id !== "brace") {
    pad.walk(0);
    pad.hold("core", true);
    return true;
  }
  if (form === "siege" && game.state.hero.run?.id === "brace") {
    return true;
  }
  if (form === "deadeye" && threat.ahead && own.rounds > 0 && threat.gap < SHOT_REACH) {
    pad.walk(0);
    tap(pad, "core");
    return true;
  }
  if (threat.gap < CLOSE + 10 && threat.ahead) {
    pad.walk(0);
    tap(pad, "heavy");
    return true;
  }
  return false;
}

function reloadBase(pad: Pad, own: Own): boolean {
  const reload = own.reload;
  if (!reload) {
    return false;
  }
  if (!reload.missed && Math.abs(reload.spot - reload.t) <= SPOT_HALF) {
    tap(pad, "core");
  }
  return false;
}

function grenadeReady(game: Game, seen: readonly Seen[]): boolean {
  const { hero } = game.state;
  const grenades = game.combat.objectsTagged("calder-shootable");
  return grenades.some(
    (g: { x: number; y: number }) =>
      Math.sign(g.x - hero.x) === hero.face &&
      Math.abs(g.x - hero.x) < SHOT_REACH &&
      seen.some((s) => Math.abs(s.foe.x - g.x) < 40),
  );
}

function windowOpen(own: Own): boolean {
  return own.cutAt >= 0 && own.clock - own.cutAt <= TRIGGER_WINDOW && own.rounds > 0;
}

function base(game: Game, pad: Pad, near: Seen, crowd: number, own: Own): void {
  const { hero } = game.state;
  const duel = near.foe.duel;
  if (windowOpen(own) && !own.reload) {
    tap(pad, "core");
    return;
  }
  if (grenadeReady(game, [near]) && !own.reload && own.rounds > 0) {
    tap(pad, "core");
    return;
  }
  if (duel.broken > 0 || duel.steel > 0 || hero.opening > 0) {
    tap(pad, "heavy");
    return;
  }
  if (game.combat.burstReady() && (crowd >= 4 || near.foe.rank !== "minion")) {
    tap(pad, "burst");
    return;
  }
  if (hero.energy >= 40 && crowd >= 3) {
    pad.walk(-hero.face);
    tap(pad, "skill");
    return;
  }
  if (hero.chain >= 3 && own.rounds > 0) {
    tap(pad, "heavy");
    return;
  }
  tap(pad, "light");
}

const BEAM_REACH = 300;

function inLine(game: Game, seen: readonly Seen[]): Seen[] {
  return seen.filter((s) => s.ahead && s.gap < BEAM_REACH && Math.abs(s.lift) < 24);
}

const FIRING = new Set(["beamFull", "beamHold"]);
const BATTERY_ROUNDS = 4;
const CALM_REACH = 100;

const heldRank = (game: Game, id: string): number => game.state.progress.build.techniques[id] ?? 0;

const chose = (game: Game, id: string): boolean => game.state.progress.build.ascension === id;

function siegeBrace(game: Game, pad: Pad, seen: readonly Seen[]): boolean {
  const run = game.state.hero.run;
  const line = inLine(game, seen);
  const engine = heldRank(game, "ca_si_engine") > 0;
  if (engine && FIRING.has(run?.id)) {
    pad.hold("core", line.length > 0);
    return true;
  }
  if (run?.id !== "brace") {
    return false;
  }
  const big = line.some((s) => s.foe.rank !== "minion" || s.foe.duel.steel > 0);
  const threat = seen.some((s) => s.foe.duel.tell === "gold" && s.ahead && s.gap < THREAT);
  const enough = line.length >= 3 || big ? run.n >= 3 : run.n >= 2;
  const goesOn = engine && enough && line.length > 0;
  pad.hold("core", threat || !enough || goesOn);
  return true;
}

function siege(game: Game, pad: Pad, near: Seen, seen: readonly Seen[], crowd: number, own: Own): void {
  const { hero } = game.state;
  const duel = near.foe.duel;
  const line = inLine(game, seen);
  if (duel.broken > 0 || duel.steel > 0 || hero.opening > 0) {
    tap(pad, "heavy");
    return;
  }
  if (game.combat.burstReady() && (line.length >= 4 || near.foe.rank !== "minion")) {
    tap(pad, "burst");
    return;
  }
  const battery = chose(game, "ca_battery");
  const calm = !seen.some((s) => s.foe.duel.tell && s.gap < CALM_REACH);
  if (battery ? calm && own.rounds >= BATTERY_ROUNDS && line.length >= 2 : hero.energy >= 40 && crowd >= 3) {
    tap(pad, "skill");
    return;
  }
  if (own.rounds >= 2 && own.loading === null && (line.length >= 2 || near.foe.rank !== "minion")) {
    pad.hold("core", true);
    return;
  }
  if (hero.chain >= 2) {
    tap(pad, "heavy");
    return;
  }
  tap(pad, "light");
}

const COIN_BAND = 14;

const coinSeen = new WeakMap<object, number>();

function coinInBand(game: Game): boolean {
  const { hero } = game.state;
  const coins = game.combat.objectsTagged("calder-shootable");
  return coins.some((c: { x: number; y: number }) => {
    const before = coinSeen.get(c) ?? c.y;
    coinSeen.set(c, c.y);
    const falling = c.y > before;
    return falling && Math.sign(c.x - hero.x) === hero.face && Math.abs(c.y - (hero.y - 20)) < COIN_BAND;
  });
}

function marked(own: Own): number {
  let n = 0;
  for (const [foe, mark] of own.marks) {
    if (foe.hp > 0) {
      n += mark.n;
    }
  }
  return n;
}

function deadeye(game: Game, pad: Pad, near: Seen, seen: readonly Seen[], crowd: number, own: Own): void {
  const { hero } = game.state;
  const duel = near.foe.duel;
  const coins = game.combat.objectsTagged("calder-shootable").length;
  if (duel.broken > 0 || duel.steel > 0 || hero.opening > 0) {
    pad.hold("core", false);
    tap(pad, "heavy");
    return;
  }
  if (game.combat.burstReady() && (seen.filter((s) => s.gap < 200).length >= 4 || near.foe.rank !== "minion")) {
    tap(pad, "burst");
    return;
  }
  if (coins === 0 && hero.energy >= 30 && (marked(own) >= 5 || (near.foe.rank !== "minion" && marked(own) >= 3))) {
    pad.hold("core", false);
    tap(pad, "skill");
    return;
  }
  if (own.rounds <= 1) {
    pad.hold("core", false);
    pad.walk(-hero.face);
    tap(pad, "evade");
    return;
  }
  pad.hold("core", own.rounds >= 3 && crowd < 3);
  if (hero.chain >= 3) {
    tap(pad, "heavy");
    return;
  }
  tap(pad, "light");
}

export const calder: Bot = {
  name: "calder",
  think(game, pad, seen) {
    const { hero } = game.state;
    const own: Own = game.combat.own();
    pad.hold("down", false);
    if (hero.form === "base" || (hero.form === "siege" && hero.run?.id !== "brace" && !FIRING.has(hero.run?.id))) {
      pad.hold("core", false);
    }
    if (hero.form === "deadeye" && coinInBand(game) && own.rounds > 0) {
      pad.hold("core", false);
      tap(pad, "core");
      return;
    }
    if (hero.form === "base") {
      reloadBase(pad, own);
    }
    if (hero.form === "siege" && siegeBrace(game, pad, seen)) {
      return;
    }
    const near = seen[0];
    if (!near) {
      pad.walk(0);
      pad.hold("core", false);
      const low = hero.form === "base" ? own.rounds < 3 && !own.reload : hero.form === "siege" && own.rounds < 4 && own.loading === null;
      if (low) {
        pad.hold("down", true);
        tap(pad, "core");
      }
      return;
    }
    if (answerThreat(game, pad, seen, hero.face, own)) {
      return;
    }
    const crowd = seen.filter((s) => s.gap < 55).length;
    const broken = seen.find((s) => s.foe.duel.broken > 0 && s.gap < 90);
    const target = broken ?? near;
    if (target.gap > CLOSE) {
      pad.walk(toward(target, hero.face));
      if (hero.form === "siege" && inLine(game, seen).length >= 2 && own.rounds >= 2 && own.loading === null) {
        pad.walk(0);
        pad.hold("core", true);
        return;
      }
      if (hero.form === "base" && target.ahead && target.gap < SHOT_REACH && target.gap > 90 && own.rounds > 2 && !own.reload && target.lift < 30) {
        tap(pad, "core");
      }
      if (hero.form === "deadeye") {
        pad.hold("core", false);
        if (target.ahead && target.gap < SHOT_REACH && own.rounds > 2 && target.lift < 30) {
          tap(pad, "core");
        }
      }
      return;
    }
    pad.walk(target.ahead ? 0 : toward(target, hero.face));
    if (target.lift > 40 && hero.ground) {
      tap(pad, "jump");
      return;
    }
    if (hero.form === "siege") {
      siege(game, pad, target, seen, crowd, own);
      return;
    }
    if (hero.form === "deadeye") {
      deadeye(game, pad, target, seen, crowd, own);
      return;
    }
    base(game, pad, target, crowd, own);
  },
};
