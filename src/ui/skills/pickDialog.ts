import { currentBuildStats } from "../../game/build/stats";
import "./pickDialog.css";
import { BOONS } from "../../constants/boons";
import { stageRunId } from "../../game/adventure";
import { cardView } from "../../game/build/cardView";
import { clearPresses, releaseAll } from "../../game/input";
import { answerPick } from "../../game/progress";
import { character, game, progress, rng } from "../../game/state";
import { mentorPortraitUrl } from "../../mentorArt";
import { sfx } from "../../services/audio";
import type { Card } from "../../types/build";
import type { PickAnswer } from "../../types/pick";

import { cardCount, cardKey, dealCards } from "../../utils/cards";
import { el } from "../dom";
import { buildKey, pickSlots } from "./buildSlots";
import { cardFace } from "./cardFace";
import { pickCard } from "./pickCard";
import { createPickTools, type PickTool } from "./pickTools";

/** input this soon after the cards appear is ignored, so a J or a tap mashed mid-fight picks nothing by accident */
const INPUT_LOCK_MS = 280;
const CONFIRM_MS = 220;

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
  <div class="level-up-build" aria-label="Your skills and charms"></div>
  <div class="level-up-cards" role="group" aria-label="Cards to choose from"></div>
  <p class="level-up-hint keys"><kbd>A</kbd> <kbd>D</kbd> to choose, <kbd>J</kbd> to take</p>
  <p class="level-up-hint touch-hint">Tap a card to take it</p>
  <p class="level-up-hint banish-hint">Choose a card to banish for this run</p>`;
const title = dialog.querySelector("h2") as HTMLElement;
const sub = dialog.querySelector(".level-up-sub") as HTMLElement;
const mentorFace = dialog.querySelector(".level-up-mentor") as HTMLElement;
const build = dialog.querySelector(".level-up-build") as HTMLElement;
const cards = dialog.querySelector(".level-up-cards") as HTMLElement;
const tools = createPickTools(useTool);
cards.after(tools.root);
const leave = el("button", "pick-tool");
leave.type = "button";
leave.textContent = "Leave";
leave.hidden = true;
tools.root.append(leave);

/** where the cards come from and where an answer goes: solo play acts at once, a co-op room may send it to the host */
export interface PickSource {
  /** this player has a card to choose now */
  waiting(): boolean;
  answer(answer: PickAnswer<Card>): void;
  /** the stage run the cards belong to, so a mentor's cards stay dealt between visits; null outside a stage */
  stageRun(): number | null;
}
const SOLO: PickSource = { waiting: () => game.mode === "pick", answer: answerPick, stageRun: stageRunId };
let source: PickSource = SOLO;

/** a co-op room takes the cards over until called with null; cards dealt for the old source are put away */
export function setPickSource(next: PickSource | null): void {
  source = next ?? SOLO;
  dealtFor = "";
  if (dialog.open) close();
}

let dealt: Card[] = [];
let selected = 0;
let shownAt = 0;
/** B was pressed: the next card chosen is banished */
let banishing = false;
/** the pick the cards on the table were dealt for, so cards put away under a room's pause menu come back the same */
let dealtFor = "";
/** what the tools and slots last showed */
let shownBuild = "";
let chosen: { card: Card; at: number; banish: boolean } | null = null;

const mentorRunId = (): number | null => source.stageRun();

function pickKey(): string {
  const id = mentorRunId();
  return id !== null ? `mentor:${id}` : `${game.wave}:${progress.level}:${progress.picks}`;
}

function describePick(): void {
  const mentor = mentorRunId() !== null;
  title.textContent = mentor ? "Upgrade skills" : `Wave ${game.wave} clear`;
  const more = progress.picks - 1;
  sub.textContent = more > 0 ? `Choose one, ${more} more after this` : "Choose one";
  leave.hidden = !mentor;
  const face = mentor ? mentorPortraitUrl() : null;
  mentorFace.hidden = !face;
  if (face) mentorFace.style.backgroundImage = `url("${face}")`;
}

const locked = (): boolean => chosen !== null || performance.now() - shownAt < INPUT_LOCK_MS;

function select(index: number): void {
  if (chosen) return;
  selected = (index + dealt.length) % dealt.length;
  cards.querySelectorAll<HTMLButtonElement>(".pick").forEach((card, i) => {
    card.classList.toggle("selected", i === selected);
    if (i === selected) card.focus({ preventScroll: true });
  });
}

/** the slots and tool counts, redrawn when the build changed */
function showBuild(): void {
  const b = progress.build;
  const key = `${buildKey(b)}${b.rerolls}${b.skips}${b.banishes}${banishing}`;
  if (key === shownBuild) return;
  shownBuild = key;
  build.replaceChildren(...pickSlots(b));
  tools.update(b, banishing);
  dialog.classList.toggle("banishing", banishing);
}

/** deal fresh cards for the oldest waiting pick and lay them out; `without` are left out, as after a reroll */
function deal(without: readonly string[] = []): void {
  dealt = dealCards(character, cardView(), rng, cardCount(currentBuildStats().luck, rng), BOONS, without);
  banishing = false;
  describePick();
  cards.dataset.count = String(dealt.length);
  cards.replaceChildren(...dealt.map((card, i) => pickCard(cardFace(character, card, progress.build), i)));
  dealtFor = pickKey();
  shownAt = performance.now();
  shownBuild = "";
  showBuild();
  select(0);
}

function close(): void {
  chosen = null;
  dialog.classList.remove("confirming");
  dialog.close();
  releaseAll();
  clearPresses();
}

const canLeave = (): boolean => !chosen && mentorRunId() !== null && game.mode === "pick";

function leaveMentor(): void {
  if (!canLeave()) return;
  source.answer({ t: "leave" });
  if (banishing) {
    banishing = false;
    showBuild();
  }
  close();
}

function answer(a: PickAnswer<Card>, without: readonly string[] = []): void {
  dealtFor = "";
  source.answer(a);
  if (source.waiting()) deal(without);
  else close();
}

function take(index: number): void {
  const card = dealt[index];
  if (!card || locked()) return;
  if (banishing && card.type === "boon") return;
  select(index);
  chosen = { card, at: performance.now(), banish: banishing };
  dialog.classList.add("confirming");
  cards.querySelectorAll(".pick")[index]?.classList.add("chosen");
  if (banishing) sfx.denied();
  else sfx.learn();
}

function finishChoice(): void {
  if (!chosen || performance.now() - chosen.at < CONFIRM_MS) return;
  const { card, banish } = chosen;
  chosen = null;
  dialog.classList.remove("confirming");
  if (banish) answer({ t: "banish", card }, [cardKey(card)]);
  else answer({ t: "take", card });
}

function useTool(tool: PickTool): void {
  if (locked()) return;
  const b = progress.build;
  if (tool === "reroll" && b.rerolls > 0) answer({ t: "reroll" }, dealt.map(cardKey));
  else if (tool === "skip" && b.skips > 0) answer({ t: "skip" });
  else if (tool === "banish" && (banishing || b.banishes > 0)) {
    banishing = !banishing;
    showBuild();
    return;
  } else return;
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
    if (card) take(Number(card.dataset.index));
  });
  cards.addEventListener("pointerover", (ev) => {
    const card = (ev.target as HTMLElement).closest<HTMLElement>(".pick");
    if (card && ev.pointerType === "mouse") select(Number(card.dataset.index));
  });
  leave.addEventListener("click", leaveMentor);
  dialog.addEventListener("cancel", (ev) => {
    ev.preventDefault();
    leaveMentor();
  });
  dialog.addEventListener("keydown", (ev) => {
    const run = KEYS[ev.code];
    if (!run) return;
    ev.preventDefault();
    if (ev.code === "Escape" && canLeave()) ev.stopPropagation();
    if (!ev.repeat) run();
  });
}

/** open the pick when a cleared wave finds skill points waiting */
export function syncPickDialog(): void {
  finishChoice();
  if (dialog.open && source !== SOLO && !source.waiting()) close();
  if (dialog.open) return showBuild();
  if (!source.waiting()) return;
  releaseAll();
  dialog.showModal();
  if (dealtFor !== pickKey()) return deal();
  describePick();
  shownAt = performance.now();
  select(selected);
}
