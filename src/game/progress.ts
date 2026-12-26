import { ascend, form, heal, rankXp, takeForm } from "../combat";
import { CARDS_SHOWN, MAX_LEVEL, PICK_COUNT, REST } from "../constants/growth";
import { PAL } from "../constants/palette";
import { LEVEL_UP_RESTORE } from "../constants/progression";
import { sfx } from "../services/audio";
import { deepOpen, secretOpen } from "../store/mastery";
import { armoryBonus, runRates } from "../store/meta";
import { noteSeen } from "../store/seen";
import type { Card, PickKind } from "../types/build";
import { PK } from "../types/particle";
import type { PickAnswer } from "../types/pick";
import { withTechnique } from "../utils/build";
import { picksBetween } from "../utils/cardSupply";
import { type CardView, pickKindOf } from "../utils/cards";
import { formOf } from "../utils/forms";
import { clamp } from "../utils/math";
import { xpToNext } from "../utils/progression";
import { ascensionSeenId, formSeenId, techniqueSeenId } from "../utils/seen";
import { withShards } from "../utils/shards";
import { computeStats, ratedStats } from "../utils/stats";
import { notePicksDue } from "./adventure";
import { showBanner } from "./banners";
import { coop, playerTag } from "./coopHooks";
import { createFloorRing } from "./effects/floorRing";
import { feat } from "./feat";
import { character, freshProgress, fxRng, game, hero, lights, particles, progress } from "./state";

export function refreshProgress(): void {
  const bonus = withShards(armoryBonus(), progress.heartShards, progress.manaShards);
  progress.stats = ratedStats(computeStats(character, form(), progress.level, bonus), runRates());
  hero.hp = Math.min(hero.hp, progress.stats.hp);
  hero.energy = Math.min(hero.energy, progress.stats.energy);
}

export function refreshGrowing(): void {
  const before = progress.stats;
  refreshProgress();
  hero.hp = Math.min(progress.stats.hp, hero.hp + Math.max(0, progress.stats.hp - before.hp));
  hero.energy = Math.min(progress.stats.energy, hero.energy + Math.max(0, progress.stats.energy - before.energy));
}

function celebrateLevel(pick: boolean): void {
  game.fx.push(createFloorRing(hero.x, hero.y, 34, PAL.heal, pick ? 0.6 : 0.3));
  if (!pick) {
    return;
  }
  showBanner(`Level ${progress.level}`, 1.4, "note");
  lights.add(hero.x, hero.y - 18, 60, PAL.heal[3], 0.8, 0.6);
  for (let i = 0; i < 18; i++) {
    particles.spawn(
      PK.STAR,
      hero.x + fxRng.range(-10, 10),
      hero.y - fxRng.range(0, 30),
      0,
      -fxRng.range(20, 60),
      fxRng.range(0.5, 1),
      { col: fxRng.pick([PAL.heal[3], PAL.heal[4]]), size: fxRng.range(1, 2.5) },
    );
  }
  sfx.levelUp();
}

export function gainXp(amount: number): void {
  if (progress.level >= MAX_LEVEL) {
    return;
  }
  progress.xp += amount;
  const from = progress.level;
  while (progress.level < MAX_LEVEL && progress.xp >= xpToNext(progress.level)) {
    progress.xp -= xpToNext(progress.level);
    progress.level++;
  }
  if (progress.level >= MAX_LEVEL) {
    progress.xp = 0;
  }
  if (progress.level === from) {
    return;
  }
  feat({ kind: "levelReached", level: progress.level, hero: character.id });
  refreshProgress();
  heal(LEVEL_UP_RESTORE * (progress.level - from));
  const gained = picksBetween(from, progress.level);
  celebrateLevel(gained.length > 0);
  if (!gained.length) {
    return;
  }
  progress.picks = [...progress.picks, ...gained];
  notePicksDue();
}

export const earnXp = (amount: number): void => gainXp(amount * runRates().xp * rankXp());

export function openPicks(): void {
  const room = coop();
  if (room) {
    room.openPicks();
    return;
  }
  if (progress.picks.length && game.mode === "play") {
    game.mode = "pick";
  }
}

export function leavePicks(): void {
  if (game.mode === "pick") {
    game.mode = "play";
  }
}

export const cardView = (): CardView => ({
  hero: character,
  form: hero.form,
  build: progress.build,
  secretOpen: (formId) => secretOpen(character.id, formId),
  deepOpen: (formId) => deepOpen(character.id, formId),
  count: clamp(PICK_COUNT + runRates().cards, CARDS_SHOWN.least, CARDS_SHOWN.most),
});

export const nextPick = (): PickKind | null => {
  const kind = progress.picks[0];
  return kind === undefined ? null : pickKindOf(kind, { form: hero.form, build: progress.build });
};

const toolsAllowed = (): boolean => nextPick() === "technique";

function spendPick(): void {
  progress.picks = progress.picks.slice(1);
  if (!progress.picks.length) {
    leavePicks();
  }
}

function takeRest(): void {
  heal(REST.hp);
  hero.energy = Math.min(progress.stats.energy, hero.energy + progress.stats.energy * REST.energy);
}

function takeClass(id: string): void {
  takeForm(id);
  refreshProgress();
  hero.hp = progress.stats.hp;
  showBanner(`${playerTag()}${formOf(character, id).name}`, 2.4, "build");
  noteSeen(formSeenId(character.id, id));
  feat({ kind: "classTaken", hero: character.id, form: id });
}

function takeAscension(id: string): void {
  progress.build = { ...progress.build, ascension: id };
  ascend();
  const name = character.forms.ascensions.find((a) => a.id === id)?.name ?? id;
  showBanner(`${playerTag()}${name}`, 2.4, "build");
  noteSeen(ascensionSeenId(id));
  feat({ kind: "ascended", hero: character.id, ascension: id });
}

export function learnTechnique(id: string, rank: number): void {
  progress.build = withTechnique(progress.build, id, rank);
  noteSeen(techniqueSeenId(id));
}

function choose(card: Card): void {
  if (card.type === "technique") {
    learnTechnique(card.id, card.rank);
  } else if (card.type === "class") {
    takeClass(card.id);
  } else if (card.type === "ascension") {
    takeAscension(card.id);
  } else {
    takeRest();
  }
  spendPick();
}

function skipPick(): void {
  if (progress.build.skips <= 0 || !toolsAllowed()) {
    return;
  }
  progress.build = { ...progress.build, skips: progress.build.skips - 1 };
  spendPick();
}

function banish(card: Card): void {
  if (progress.build.banishes <= 0 || card.type !== "technique" || !toolsAllowed()) {
    return;
  }
  progress.build = {
    ...progress.build,
    banishes: progress.build.banishes - 1,
    banished: [...progress.build.banished, card.id],
  };
}

function reroll(): void {
  if (progress.build.rerolls <= 0 || !toolsAllowed()) {
    return;
  }
  progress.build = { ...progress.build, rerolls: progress.build.rerolls - 1 };
}

export function answerPick(answer: PickAnswer<Card>): void {
  if (!progress.picks.length) {
    return;
  }
  if (answer.t === "take") {
    choose(answer.card);
  } else if (answer.t === "skip") {
    skipPick();
  } else if (answer.t === "banish") {
    banish(answer.card);
  } else if (answer.t === "leave") {
    leavePicks();
  } else {
    reroll();
  }
}

export function resetProgress(): void {
  Object.assign(progress, freshProgress());
}
