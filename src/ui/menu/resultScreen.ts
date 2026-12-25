import { STAGE_WAVES } from "../../constants/waves";
import { lastRun } from "../../game/runEnd";
import "../results/results.css";
import { STAGES } from "../../stages";
import { runAchievements } from "../../store/achievements";
import { inRoom } from "../../store/coop";
import { bank } from "../../store/meta";
import { keepsStageRecords, stageBest } from "../../store/stageRecords";
import { closestGoals, unlockedThisRun } from "../../store/unlocks";
import type { MenuView } from "../../types/menu";
import type { RunOutcome, StageResult } from "../../types/run";
import { el } from "../dom";
import { gainList } from "../results/gainList";
import { practiceNote } from "../results/practiceNote";
import { runFacts } from "../results/runFacts";
import { runHero } from "../results/runHero";
import { sourceList } from "../results/sourceList";
import { goalList } from "../unlocks/goalList";
import { startGame, startStage } from "./menuActions";
import { menuItem } from "./menuItem";
import { showScreen } from "./menuState";

const RESULT_TITLES: Record<RunOutcome, string> = {
  clear: "Stage clear",
  beyond: "The eye is shut",
  fallen: "Fallen",
  left: "Left the room",
};

const STAGE_RESULT_TITLES: Record<RunOutcome, string> = {
  ...RESULT_TITLES,
  beyond: RESULT_TITLES.clear,
  fallen: "Warp crystal lost",
};

const GOALS_SHOWN = 3;

const stageName = (stage: StageResult): string => `${STAGES[stage.stage].name}${stage.hyper ? " Hyper" : ""}`;

function section(heading: string, content: HTMLElement): HTMLElement {
  const box = el("section", "result-section");
  box.append(el("h3", "result-heading", heading), content);
  return box;
}

function navigation(stage: StageResult | undefined): HTMLElement {
  const list = el("nav", "menu-list result-nav");
  list.setAttribute("aria-label", "After the run");
  const armory = menuItem("Armory", () => showScreen("armory"));
  armory.dataset.opens = "armory";
  if (inRoom()) {
    list.append(
      menuItem("Back to the room", () => showScreen("coop")),
      armory,
    );
    return list;
  }
  const again = stage ? () => startStage({ stage: stage.stage, hyper: stage.hyper }) : startGame;
  const choose = menuItem("Choose stage", () => showScreen("stage"));
  choose.dataset.opens = "stage";
  list.append(
    menuItem("Play again", again),
    choose,
    armory,
    menuItem("Main menu", () => showScreen("main")),
  );
  return list;
}

function watchEdges(scroll: HTMLElement): void {
  const edges = (): void => {
    scroll.toggleAttribute("data-scrolled", scroll.scrollTop > 0);
    scroll.toggleAttribute("data-more", scroll.scrollTop + scroll.clientHeight < scroll.scrollHeight - 1);
  };
  scroll.addEventListener("scroll", edges, { passive: true });
  requestAnimationFrame(edges);
}

export function resultScreen(): MenuView {
  const run = lastRun();
  const { stage, report } = run;
  const scroll = el("div", "menu-scroll result-body");
  watchEdges(scroll);
  const summary = el("div", "result-summary");
  if (report) {
    const best = stage && keepsStageRecords() ? stageBest(stage.stage, stage.hyper) : null;
    summary.append(runHero(report, stage), runFacts(report, stage, best));
    if (stage && !keepsStageRecords()) summary.append(practiceNote());
  }
  summary.append(section("Gained", gainList(run.coins, bank(), runAchievements(), unlockedThisRun())));
  const details = el("div", "result-details");
  const goals = closestGoals(GOALS_SHOWN);
  if (goals.length) details.append(section("Close to unlocking", goalList(goals)));
  if (report?.sources.length) details.append(section("Damage by source", sourceList(report)));
  scroll.append(summary, details);
  const content = el("div", "menu-sub");
  content.append(scroll, navigation(stage));
  return {
    title: stage ? STAGE_RESULT_TITLES[run.outcome] : RESULT_TITLES[run.outcome],
    subtitle: stage
      ? stage.cleared
        ? stageName(stage)
        : stage.where
      : run.outcome === "left"
        ? ""
        : `Wave ${run.wave} of ${STAGE_WAVES}`,
    content,
  };
}
