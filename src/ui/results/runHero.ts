import { BUST_PIXELS } from "../../constants/portrait";
import { CHARACTERS } from "../../heroes/roster";
import { chosenJob } from "../../store/jobs";
import type { RunReport, StageResult } from "../../types/run";
import { el } from "../dom";
import { showPortrait } from "../portrait";

export function runHero(report: RunReport, stage?: StageResult): HTMLElement {
  const hero = CHARACTERS.find(({ id }) => id === report.hero) ?? CHARACTERS[0];
  const box = el("div", "hero-art run-hero");
  box.style.setProperty("--accent", hero.accent);
  const bust = el("img", "hero-bust");
  bust.alt = "";
  showPortrait(bust, hero.id, chosenJob(hero.id), "bust", BUST_PIXELS);
  box.append(bust, el("strong", "hero-name run-hero-name", hero.name));
  if (!stage) return box;
  const grade = el("div", "run-grade");
  grade.dataset.grade = stage.grade;
  grade.append(el("small", "", "Grade"), el("b", "", stage.grade));
  box.append(grade);
  return box;
}
