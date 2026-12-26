import type { Bot, Pad, Seen } from "./bots/types.ts";
import type { Game } from "./load.ts";
import { seedCrypto } from "./shims.ts";

const THINK_EVERY = 13;
const TAP_STEPS = 5;
const STEPS_PER_SECOND = 120;
const ASK_REACH = 80;
const EARLY = 120;
const CROWDED = 3;
const SIEGE_REACH = 70;
const BESIEGED_SECONDS = 1.5;
const BESIEGER_FIRST = 1000;

export interface PlayOptions {
  hero: string;
  form: string;
  stage: string;
  seconds: number;
  seed: number;
  bot: Bot;
  techniques?: readonly string[];
  ascension?: number;
  vows?: readonly string[];
}

export interface PlayReport {
  hero: string;
  form: string;
  bot: string;
  stage: string;
  seed: number;
  outcome: string;
  seconds: number;
  stageSeconds: number;
  level: number;
  kills: number;
  falls: number;
  crystal: number;
  bestRank: number;
  counts: Record<string, number>;
  fights: { rank: string; seconds: number }[];
  moves: Record<string, number>;
  every: { at: number; hp: number; level: number; kills: number; foes: number; crystal: number }[];
}

export function makePad(game: Game): { pad: Pad; age(): void } {
  const { input } = game;
  const taps = new Map<string, number>();
  let dir = 0;
  const pad: Pad = {
    hold: (action, on) => (on ? input.press(action) : input.release(action)),
    tap(action) {
      if (!input.isHeld(action)) {
        input.press(action);
        taps.set(action, TAP_STEPS);
      }
    },
    walk(next) {
      if (next === dir) {
        return;
      }
      input.release(dir < 0 ? "left" : "right");
      dir = next;
      if (dir) {
        input.press(dir < 0 ? "left" : "right");
      }
    },
  };
  return {
    pad,
    age() {
      for (const [action, left] of taps) {
        if (left > 1) {
          taps.set(action, left - 1);
        } else {
          input.release(action);
          taps.delete(action);
        }
      }
    },
  };
}

export function look(game: Game): Seen[] {
  const { hero, game: world } = game.state;
  const crystal = game.adventure.crystalView?.();
  const seen: Seen[] = world.enemies
    .filter((e: { hp: number; type: string }) => e.hp > 0)
    .map((foe: { x: number; y: number; type: string }) => {
      const [, cy] = game.enemies.enemyCenter(foe);
      const dx = foe.x - hero.x;
      return { foe, gap: Math.abs(dx), ahead: Math.sign(dx) === hero.face || Math.abs(dx) < 6, lift: hero.y - cy };
    });
  const besieged = crystal && world.t - Math.max(crystal.struckAt, crystal.siegeAt) < BESIEGED_SECONDS;
  const atCrystal = (s: Seen): boolean => !!crystal && Math.abs(s.foe.x - crystal.x) < SIEGE_REACH;
  const worry = (s: Seen): number => {
    const siege = crystal ? Math.abs(s.foe.x - crystal.x) : 0;
    const first = besieged && atCrystal(s) && Math.abs(hero.x - crystal.x) > SIEGE_REACH ? -BESIEGER_FIRST : 0;
    return s.gap + siege * 0.35 + (s.foe.type === "riftgate" ? 60 : 0) + first;
  };
  return seen.sort((a, b) => worry(a) - worry(b));
}

export function takePicks(game: Game, { form, ascension = 0 }: Pick<PlayOptions, "form" | "ascension">): void {
  const { progress, hero, game: world } = game.state;
  const kinds = progress.picks;
  for (const kind of kinds) {
    if (kind === "class" && form !== "base") {
      game.combat.takeForm(form);
    }
    if (kind === "technique") {
      const known = game.forms.techniquesOf(game.state.character, hero.form).filter((t: { secret?: boolean; needs?: readonly string[] }) =>
          !t.secret && (t.needs?.every((id) => progress.build.techniques[id] > 0) ?? true),
      );
      const open = known.filter((t: { id: string }) => (progress.build.techniques[t.id] ?? 0) < 2);
      const card = open[Math.floor(open.length * ((progress.level * 0.37) % 1))];
      if (card) {
        const rank = (progress.build.techniques[card.id] ?? 0) + 1;
        progress.build.techniques = { ...progress.build.techniques, [card.id]: rank };
      }
    }
    if (kind === "ascension") {
      progress.build.ascension = game.forms.ascensionsOf(game.state.character, hero.form)[ascension]?.id ?? null;
    }
  }
  progress.picks = [];
  world.mode = "play";
}

export function play(game: Game, options: PlayOptions): PlayReport {
  const { state, step, run, adventure } = game;
  const character = game.roster.CHARACTERS.find((c: { id: string }) => c.id === options.hero);
  state.setCharacter(character);
  game.menu.closeMenu?.();
  run.resetRun("");
  game.input.releaseAll();
  game.input.clearPresses();
  seedCrypto(options.seed);
  state.rng.s = Math.imul(options.seed, 2654435761) >>> 0 || 1;
  state.fxRng.s = (Math.imul(options.seed, 40503) + 1) >>> 0;
  options.bot.start?.(options.seed);
  game.bonds.clearBonds();
  game.bonds.swearVows(options.vows ?? []);
  adventure.beginAdventure(options.stage, false);
  adventure.startAdventureAt(1);
  for (const id of options.techniques ?? []) {
    game.progress.learnTechnique(id, 2);
  }
  const { pad, age } = makePad(game);
  const counts: Record<string, number> = { crush: 0, broken: 0, execute: 0, perfect: 0, parry: 0, hurt: 0, asked: 0, askedEarly: 0, crowded: 0, down: 0, lostAlone: 0, lostNear: 0, lostDown: 0 };
  let crystalBefore = 1;
  const attacksSeen = new WeakMap<object, number>();
  const bigSince = new Map<object, { rank: string; from: number }>();
  const fights: { rank: string; seconds: number }[] = [];
  const moves: Record<string, number> = {};
  const every: PlayReport["every"] = [];
  const words = new WeakSet<object>();
  let falls = 0;
  let lastState = "";
  let lastRun: unknown = null;
  let lastStruck = state.hero.struckAt;
  let bestRank = 0;
  let steps = 0;
  const most = options.seconds * STEPS_PER_SECOND;
  while (steps < most && state.game.mode !== "clear" && !adventure.crystalShattered() && !adventure.stageWon()) {
    if (state.progress.picks.length || state.game.mode === "pick") {
      takePicks(game, options);
    }
    if (steps % THINK_EVERY === 0 && state.hero.state !== "dead") {
      options.bot.think(game, pad, look(game));
    }
    step.stepGame();
    age();
    steps++;
    const telling = state.game.enemies.filter(
      (foe: { x: number; duel: { tell: string | null } }) => foe.duel.tell && Math.abs(foe.x - state.hero.x) < ASK_REACH,
    ).length;
    counts.crowded += telling >= CROWDED ? 1 / STEPS_PER_SECOND : 0;
    counts.down += state.hero.state === "dead" ? 1 / STEPS_PER_SECOND : 0;
    const crystalNow = adventure.crystalView?.()?.share ?? crystalBefore;
    const lost = Math.max(0, crystalBefore - crystalNow);
    crystalBefore = crystalNow;
    if (state.hero.state === "dead") {
      counts.lostDown += lost;
    } else if (adventure.crystalAlone()) {
      counts.lostAlone += lost;
    } else {
      counts.lostNear += lost;
    }
    for (const foe of state.game.enemies) {
      if (foe.rank !== "minion" && foe.title && !bigSince.has(foe)) {
        bigSince.set(foe, { rank: foe.rank, from: state.game.t });
      }
    }
    for (const [foe, since] of bigSince) {
      if ((foe as { hp: number }).hp <= 0) {
        fights.push({ rank: since.rank, seconds: Math.round(state.game.t - since.from) });
        bigSince.delete(foe);
      }
    }
    for (const foe of state.game.enemies) {
      const before = attacksSeen.get(foe) ?? foe.duel.attacks;
      attacksSeen.set(foe, foe.duel.attacks);
      const near = Math.abs(foe.x - state.hero.x) < ASK_REACH && state.hero.state !== "dead";
      if (foe.duel.attacks > before && foe.duel.tell && near) {
        counts.asked++;
        counts.askedEarly += adventure.stageSeconds() < EARLY ? 1 : 0;
      }
    }
    for (const n of state.game.numbers) {
      if (!words.has(n) && n.tag in counts && !n.value) {
        words.add(n);
        counts[n.tag]++;
      }
    }
    if (state.hero.state === "dead" && lastState !== "dead") {
      falls++;
    }
    lastState = state.hero.state;
    if (state.hero.struckAt !== lastStruck) {
      lastStruck = state.hero.struckAt;
      counts.hurt++;
    }
    if (state.hero.run && state.hero.run !== lastRun) {
      moves[state.hero.run.id] = (moves[state.hero.run.id] ?? 0) + 1;
    }
    lastRun = state.hero.run;
    bestRank = Math.max(bestRank, state.hero.rank.level);
    if (steps % (30 * STEPS_PER_SECOND) === 0) {
      const watch = adventure.crystalWatch?.(state.game.t);
      every.push({
        at: Math.round(state.game.clock),
        hp: Math.round(state.hero.hp),
        level: state.progress.level,
        kills: state.game.kills,
        foes: state.game.enemies.length,
        crystal: Math.round((watch?.share ?? 0) * 100) / 100,
      });
    }
  }
  const watch = adventure.crystalWatch?.(state.game.t);
  return {
    hero: options.hero,
    form: options.form,
    bot: options.bot.name,
    stage: options.stage,
    seed: options.seed,
    outcome: adventure.crystalShattered() ? "lost" : adventure.stageWon() ? "clear" : "time",
    seconds: Math.round(state.game.clock),
    stageSeconds: Math.round(adventure.stageSeconds()),
    level: state.progress.level,
    kills: state.game.kills,
    falls,
    crystal: Math.round((watch?.share ?? 0) * 100) / 100,
    bestRank: Math.round(bestRank * 10) / 10,
    counts,
    fights,
    moves,
    every,
  };
}
