import { BUST_PIXELS } from "../../constants/portrait";
import { CHARACTERS } from "../../heroes/roster";
import type { RunReport, StageResult } from "../../types/run";
import { formOf } from "../../utils/forms";
import { el } from "../dom";
import { showPortrait } from "../portrait";

export function runHero(report: RunReport, stage: StageResult, graded: boolean): HTMLElement {
  const hero = CHARACTERS.find(({ id }) => id === report.hero) ?? CHARACTERS[0];
  const box = el("div", "hero-art run-hero");
  box.style.setProperty("--accent", formOf(hero, report.form).look.accent);
  const bust = el("img", "hero-bust");
  bust.alt = "";
  showPortrait(bust, hero.id, report.form, "bust", BUST_PIXELS);
  box.append(bust, el("strong", "hero-name run-hero-name", hero.name));
  if (!graded) {
    return box;
  }
  const grade = el("div", "run-grade");
  grade.dataset.grade = stage.grade;
  grade.append(el("small", "", "Grade"), el("b", "", stage.grade));
  box.append(grade);
  return box;
}
