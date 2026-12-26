import { REPO_URL } from "../../constants/feedback";
import { FACE_PIXELS } from "../../constants/portrait";
import { GAME_VERSION, SITE_PAGES } from "../../constants/sitePages";
import { STAGE_ORDER } from "../../constants/stageGraph";
import { stageStatus } from "../../game/adventure";
import { inJourney } from "../../game/journey";
import { character, progress } from "../../game/state";
import { isTraining } from "../../game/training";
import { inRoom, roomView } from "../../store/coop";
import { startForm } from "../../store/mastery";
import { stagesCleared } from "../../store/stageRecords";
import type { MenuContext, MenuScreen, MenuView } from "../../types/menu";
import { formOf } from "../../utils/forms";
import { el } from "../dom";
import { showPortrait } from "../portrait";
import { heldList } from "../run/heldList";
import { leaveRoom } from "./coopActions";
import { leaveMenu, quitRun, restartRun, startPracticeAgain } from "./menuActions";
import { menuItem } from "./menuItem";
import { chooseHeroFor, showScreen } from "./menuState";

function screenItem(label: string, screen: MenuScreen): HTMLButtonElement {
  const item = menuItem(label, () => showScreen(screen));
  item.dataset.opens = screen;
  return item;
}

/** a footer link; one to GitHub opens in a new tab so the game stays open */
function footLink(href: string, label: string): HTMLAnchorElement {
  const link = document.createElement("a");
  link.href = href;
  link.textContent = label;
  if (href.startsWith("http")) {
    link.target = "_blank";
    link.rel = "noopener";
  }
  return link;
}

function titleFooter(): HTMLElement {
  const footer = document.createElement("p");
  footer.className = "menu-foot";
  const links = document.createElement("span");
  links.className = "menu-foot-links";
  const source = footLink(REPO_URL, "Source on GitHub");
  const version = document.createElement("span");
  version.textContent = `v${GAME_VERSION}`;
  links.append(...SITE_PAGES.map((page) => footLink(page.href, page.label)), source, version);
  footer.append(links);
  return footer;
}

function startItem(): HTMLButtonElement {
  const item = menuItem("", () => chooseHeroFor("stage"));
  item.dataset.opens = "hero";
  item.classList.add("title-start");
  const formDef = formOf(character, startForm(character.id));
  item.style.setProperty("--accent", formDef.look.accent);
  const face = el("img", "title-face");
  face.alt = "";
  showPortrait(face, character.id, formDef.id, "face", FACE_PIXELS);
  const text = el("span", "title-start-text");
  text.append(el("b", "", "Start"), el("small", "", `${character.name}, ${formDef.name}`));
  item.append(face, text, el("span", "title-cleared", `${stagesCleared()} / ${STAGE_ORDER.length} stages`));
  return item;
}

function titleScreen(): MenuView {
  const list = el("nav", "menu-list title-list");
  list.setAttribute("aria-label", "Start menu");
  if (inRoom()) list.append(screenItem(`Room ${roomView().code}`, "coop"));
  else
    list.append(
      startItem(),
      screenItem("Journeys", "journeys"),
      screenItem("Practice", "practice"),
      screenItem("Co-op", "coop"),
    );
  list.append(
    screenItem("Armory", "armory"),
    screenItem("Achievements", "achievements"),
    screenItem("Codex", "codex"),
    screenItem("Bestiary", "bestiary"),
    screenItem("Controls", "controls"),
    screenItem("Options", "options"),
  );
  const content = el("div", "menu-main");
  content.append(list, titleFooter());
  return { title: "Warpblade", subtitle: "Throw the sword. Become the sword.", content };
}

function pauseScreen(): MenuView {
  const list = el("nav", "menu-list");
  list.setAttribute("aria-label", "Pause menu");
  const content = el("div", "menu-main pause-main");
  if (inRoom()) {
    list.append(
      menuItem("Resume", leaveMenu),
      screenItem("Controls", "controls"),
      screenItem("Options", "options"),
      menuItem("Leave room", leaveRoom, "Leave? Press again"),
    );
    content.append(list, heldList());
    return {
      title: `Room ${roomView().code}`,
      subtitle: `${stageStatus()}, level ${progress.level}`,
      content,
    };
  }
  const practising = isTraining();
  const again = practising ? startPracticeAgain : restartRun;
  list.append(
    menuItem("Resume", leaveMenu),
    ...(inJourney() ? [] : [menuItem("Restart run", again, "Restart? Press again")]),
    screenItem("Controls", "controls"),
    screenItem("Options", "options"),
    menuItem(inJourney() ? "Give up" : "Quit run", quitRun, "Sure? Press again"),
  );
  content.append(list, heldList());
  return {
    title: "Paused",
    subtitle: `${stageStatus()}, level ${progress.level}`,
    content,
  };
}

export const mainScreen = (context: MenuContext): MenuView => (context === "title" ? titleScreen() : pauseScreen());
