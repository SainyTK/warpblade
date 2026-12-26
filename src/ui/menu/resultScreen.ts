import { lastRun } from "../../game/runEnd";
import "../results/results.css";
import { STAGES } from "../../stages";
import { runAchievements } from "../../store/achievements";
import { inRoom } from "../../store/coop";
import { bank } from "../../store/meta";
import { keepsStageRecords, stageBest } from "../../store/stageRecords";
import { closestGoals, unlockedThisRun } from "../../store/unlocks";
import type { JourneyMode } from "../../types/journey";
import type { MenuView } from "../../types/menu";
import type { RunOutcome, RunResult, StageResult } from "../../types/run";
import { el } from "../dom";
import { gainList } from "../results/gainList";
import { masteryGain } from "../results/masteryGain";
import { practiceNote } from "../results/practiceNote";
import { journeyFacts, runFacts } from "../results/runFacts";
import { runHero } from "../results/runHero";
import { sourceList } from "../results/sourceList";
import { goalList } from "../unlocks/goalList";
import { startStage } from "./menuActions";
import { menuItem } from "./menuItem";
import { showScreen } from "./menuState";

const RESULT_TITLES: Record<RunOutcome, string> = {
  clear: "Stage clear",
  beyond: "Stage clear",
  fallen: "Warp crystal lost",
  left: "Left the room",
};

const GOALS_SHOWN = 3;

const stageName = (stage: StageResult): string => `${STAGES[stage.stage].name}${stage.hyper ? " Hyper" : ""}`;

function section(heading: string, content: HTMLElement): HTMLElement {
  const box = el("section", "result-section");
  box.append(el("h3", "result-heading", heading), content);
  return box;
}

function journeyNavigation(list: HTMLElement, armory: HTMLElement): HTMLElement {
  const ways = menuItem("Journeys", () => showScreen("journeys"));
  ways.dataset.opens = "journeys";
  list.append(
    ways,
    armory,
    menuItem("Main menu", () => showScreen("main")),
  );
  return list;
}

function navigation(run: RunResult): HTMLElement {
  const { stage } = run;
  const list = el("nav", "menu-list result-nav");
  list.setAttribute("aria-label", "After the run");
  const armory = menuItem("Armory", () => showScreen("armory"));
  armory.dataset.opens = "armory";
  if (run.journey || run.daily) {
    return journeyNavigation(list, armory);
  }
  if (inRoom()) {
    list.append(
      menuItem("Back to the room", () => showScreen("coop")),
      armory,
    );
    return list;
  }
  const again = (): void => {
    void startStage({ stage: stage.stage, hyper: stage.hyper, vows: run.vows });
  };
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

function resultBody(run: RunResult): HTMLElement {
  const { stage, report } = run;
  const scroll = el("div", "menu-scroll result-body");
  watchEdges(scroll);
  const summary = el("div", "result-summary");
  const best = keepsStageRecords() ? stageBest(stage.stage, stage.hyper) : null;
  summary.append(
    runHero(report, stage, !run.journey),
    run.journey ? journeyFacts(report, stage, run.journey) : runFacts(report, stage, best),
  );
  if (!keepsStageRecords()) {
    summary.append(practiceNote());
  }
  if (report.mastery) {
    summary.append(section("Mastery", masteryGain(report.mastery)));
  }
  summary.append(section("Gained", gainList(run.coins, bank(), runAchievements(), unlockedThisRun(), run.daily)));
  const details = el("div", "result-details");
  const goals = closestGoals(GOALS_SHOWN);
  if (goals.length) {
    details.append(section("Close to unlocking", goalList(goals)));
  }
  if (report.sources.length) {
    details.append(section("Damage by source", sourceList(report)));
  }
  scroll.append(summary, details);
  return scroll;
}

const JOURNEY_NAMES = { expedition: "Expedition", lords: "Hall of Lords" } as const;

const JOURNEY_LINE: Readonly<Record<JourneyMode, (done: number, goal: number) => string>> = {
  expedition: (done, goal) => (done > goal ? `${done} legs, ${done - goal} past home` : `${done} of ${goal} legs`),
  lords: (done, goal) => `${done} of ${goal} lords felled`,
};

function resultTitle({ journey, daily, outcome }: RunResult): string {
  if (journey) {
    return `${JOURNEY_NAMES[journey.mode]} ${journey.legs >= journey.goal ? "complete" : "over"}`;
  }
  return daily ? "Daily Rift held" : RESULT_TITLES[outcome];
}

function resultSubtitle({ journey, stage, vows }: RunResult): string {
  if (journey) {
    return JOURNEY_LINE[journey.mode](journey.legs, journey.goal);
  }
  const place = stage.cleared ? stageName(stage) : stage.where;
  return vows?.length ? `${place}, ${vows.length} ${vows.length === 1 ? "Vow" : "Vows"}` : place;
}

export function resultScreen(): MenuView {
  const run = lastRun();
  const content = el("div", "menu-sub");
  if (!run) {
    content.append(menuItem("Main menu", () => showScreen("main")));
    return { title: "", subtitle: "", content };
  }
  content.append(resultBody(run), navigation(run));
  return { title: resultTitle(run), subtitle: resultSubtitle(run), content };
}
