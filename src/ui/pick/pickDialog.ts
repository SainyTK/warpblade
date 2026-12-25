import "./pick.css";
import { stageRunId } from "../../game/adventure";
import { clearPresses, releaseAll } from "../../game/input";
import { answerPick, cardView, nextPick } from "../../game/progress";
import { character, game, hero, progress, rng } from "../../game/state";
import { mentorPortraitUrl } from "../../mentorArt";
import { sfx } from "../../services/audio";
import type { Card, PickKind } from "../../types/build";
import type { PickAnswer } from "../../types/pick";
import { dealPick } from "../../utils/cards";
import { formOf } from "../../utils/forms";
import { el } from "../dom";
import { pickCard } from "./pickCard";
import { createPickTools, type PickTool } from "./pickTools";

const INPUT_LOCK_MS: Readonly<Record<PickKind, number>> = { technique: 280, class: 700, ascension: 600 };
const CONFIRM_MS: Readonly<Record<PickKind, number>> = { technique: 220, class: 260, ascension: 260 };

const dialog = el("dialog", "level-up");
dialog.setAttribute("aria-labelledby", "levelUpTitle");
dialog.innerHTML = `
  <div class="level-up-head">
    <div class="level-up-mentor" hidden></div>
    <div>
      <h2 id="levelUpTitle"></h2>
      <p class="level-up-sub"></p>
    </div>
  </div>
  <div class="level-up-cards" role="group" aria-label="Cards to choose from"></div>
  <p class="level-up-hint keys"><kbd>A</kbd> <kbd>D</kbd> to choose, <kbd>J</kbd> to take</p>
  <p class="level-up-hint touch-hint">Tap a card to take it</p>
  <p class="level-up-hint banish-hint">Choose a card to banish for this run</p>`;
const title = dialog.querySelector("h2") as HTMLElement;
const sub = dialog.querySelector(".level-up-sub") as HTMLElement;
const mentorFace = dialog.querySelector(".level-up-mentor") as HTMLElement;
const cards = dialog.querySelector(".level-up-cards") as HTMLElement;
const tools = createPickTools(useTool);
cards.after(tools.root);
const leave = el("button", "pick-tool");
leave.type = "button";
leave.textContent = "Leave";
leave.hidden = true;
tools.root.append(leave);

export interface PickSource {
  waiting(): boolean;
  answer(answer: PickAnswer<Card>): void;
  stageRun(): number | null;
}
const SOLO: PickSource = { waiting: () => game.mode === "pick", answer: answerPick, stageRun: stageRunId };
let source: PickSource = SOLO;

export function setPickSource(next: PickSource | null): void {
  source = next ?? SOLO;
  dealtFor = "";
  if (dialog.open) {
    close();
  }
}

let dealt: Card[] = [];
let kind: PickKind = "technique";
let selected = 0;
let shownAt = 0;
let banishing = false;
let dealtFor = "";
let shownTools = "";
let chosen: { card: Card; at: number; banish: boolean } | null = null;

function pickKey(): string {
  const id = source.stageRun();
  const base = id !== null ? `mentor:${id}` : `${game.wave}`;
  return `${base}:${progress.level}:${progress.picks.length}:${hero.form}`;
}

function describe(): void {
  const mentor = source.stageRun() !== null && kind === "technique";
  const more = progress.picks.length - 1;
  const after = more > 0 ? `, ${more} more after this` : "";
  if (kind === "class") {
    title.textContent = "Choose your class";
    sub.textContent = character.name;
  } else if (kind === "ascension") {
    title.textContent = "Ascend";
    sub.textContent = formOf(character, hero.form).name;
  } else {
    title.textContent = "Technique";
    sub.textContent = `Choose one${after}`;
  }
  leave.hidden = !mentor;
  const face = mentor ? mentorPortraitUrl() : null;
  mentorFace.hidden = !face;
  if (face) {
    mentorFace.style.backgroundImage = `url("${face}")`;
  }
}

const locked = (): boolean => chosen !== null || performance.now() - shownAt < INPUT_LOCK_MS[kind];

function select(index: number): void {
  if (chosen || !dealt.length) {
    return;
  }
  selected = (index + dealt.length) % dealt.length;
  cards.querySelectorAll<HTMLButtonElement>(".pick").forEach((card, i) => {
    card.classList.toggle("selected", i === selected);
    if (i === selected) {
      card.focus({ preventScroll: true });
    }
  });
}

function showTools(): void {
  const b = progress.build;
  const key = `${kind}${b.rerolls}${b.skips}${b.banishes}${banishing}`;
  if (key === shownTools) {
    return;
  }
  shownTools = key;
  tools.root.hidden = kind !== "technique";
  tools.update(b, banishing);
  dialog.classList.toggle("banishing", banishing);
}

function deal(without: readonly string[] = []): void {
  kind = nextPick() ?? "technique";
  dealt = dealPick(kind, cardView(), rng, without);
  banishing = false;
  dialog.dataset.kind = kind;
  dialog.style.setProperty("--accent", formOf(character, hero.form).look.accent);
  describe();
  cards.dataset.count = String(dealt.length);
  cards.replaceChildren(...dealt.map((card, i) => pickCard(character, hero.form, card, i)));
  dealtFor = pickKey();
  shownAt = performance.now();
  shownTools = "";
  showTools();
  select(0);
}

function close(): void {
  chosen = null;
  dialog.classList.remove("confirming");
  dialog.close();
  releaseAll();
  clearPresses();
}

const canLeave = (): boolean => !chosen && source.stageRun() !== null && kind === "technique" && game.mode === "pick";

function leaveMentor(): void {
  if (!canLeave()) {
    return;
  }
  source.answer({ t: "leave" });
  banishing = false;
  close();
}

function answer(a: PickAnswer<Card>, without: readonly string[] = []): void {
  dealtFor = "";
  source.answer(a);
  if (source.waiting() && a.t !== "take") {
    deal(without);
  } else if (source.waiting() && kind === "technique") {
    deal();
  } else {
    close();
  }
}

function take(index: number): void {
  const card = dealt[index];
  if (!card || locked()) {
    return;
  }
  if (banishing && card.type !== "technique") {
    return;
  }
  select(index);
  chosen = { card, at: performance.now(), banish: banishing };
  dialog.classList.add("confirming");
  cards.querySelectorAll(".pick")[index]?.classList.add("chosen");
  if (banishing) {
    sfx.denied();
  } else {
    sfx.learn();
  }
}

function finishChoice(): void {
  if (!chosen || performance.now() - chosen.at < CONFIRM_MS[kind]) {
    return;
  }
  const { card, banish } = chosen;
  chosen = null;
  dialog.classList.remove("confirming");
  if (banish) {
    answer({ t: "banish", card }, [card.id]);
  } else {
    answer({ t: "take", card });
  }
}

function useTool(tool: PickTool): void {
  if (locked() || kind !== "technique") {
    return;
  }
  const b = progress.build;
  if (tool === "reroll" && b.rerolls > 0) {
    answer(
      { t: "reroll" },
      dealt.map((card) => card.id),
    );
  } else if (tool === "skip" && b.skips > 0) {
    answer({ t: "skip" });
  } else if (tool === "banish" && (banishing || b.banishes > 0)) {
    banishing = !banishing;
    showTools();
    return;
  } else {
    return;
  }
  sfx.learn();
}

const KEYS: Record<string, () => void> = {
  Escape: leaveMentor,
  ArrowLeft: () => select(selected - 1),
  ArrowUp: () => select(selected - 1),
  KeyA: () => select(selected - 1),
  KeyW: () => select(selected - 1),
  ArrowRight: () => select(selected + 1),
  ArrowDown: () => select(selected + 1),
  KeyD: () => select(selected + 1),
  KeyS: () => select(selected + 1),
  KeyJ: () => take(selected),
  Enter: () => take(selected),
  Space: () => take(selected),
  Digit1: () => take(0),
  Digit2: () => take(1),
  Digit3: () => take(2),
  Digit4: () => take(3),
  KeyR: () => useTool("reroll"),
  KeyX: () => useTool("skip"),
  KeyB: () => useTool("banish"),
};

export function bindPickDialog(): void {
  document.body.append(dialog);
  cards.addEventListener("click", (ev) => {
    const card = (ev.target as HTMLElement).closest<HTMLElement>(".pick");
    if (card) {
      take(Number(card.dataset.index));
    }
  });
  cards.addEventListener("pointerover", (ev) => {
    const card = (ev.target as HTMLElement).closest<HTMLElement>(".pick");
    if (card && ev.pointerType === "mouse") {
      select(Number(card.dataset.index));
    }
  });
  leave.addEventListener("click", leaveMentor);
  dialog.addEventListener("cancel", (ev) => {
    ev.preventDefault();
    leaveMentor();
  });
  dialog.addEventListener("keydown", (ev) => {
    const run = KEYS[ev.code];
    if (!run) {
      return;
    }
    ev.preventDefault();
    if (ev.code === "Escape" && canLeave()) {
      ev.stopPropagation();
    }
    if (!ev.repeat) {
      run();
    }
  });
}

export function syncPickDialog(): void {
  finishChoice();
  if (dialog.open && source !== SOLO && !source.waiting()) {
    close();
  }
  if (dialog.open) {
    showTools();
    return;
  }
  if (!source.waiting()) {
    return;
  }
  releaseAll();
  dialog.showModal();
  if (dealtFor !== pickKey()) {
    deal();
    return;
  }
  describe();
  shownAt = performance.now();
  select(selected);
}
