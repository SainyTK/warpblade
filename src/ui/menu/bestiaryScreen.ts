import "./bestiary.css";
import "./listRows.css";
import { ENEMIES } from "../../constants/enemies";
import { FOE_NOTES } from "../../constants/foeNotes";
import { STAGE_ORDER } from "../../constants/stageGraph";
import { kindOf } from "../../game/enemies/kinds";
import { STAGES } from "../../stages";
import { goalSource } from "../../store/achievements";
import type { StageDef } from "../../types/campaign";
import type { EnemyType } from "../../types/enemy";
import type { MenuView } from "../../types/menu";
import { el } from "../dom";
import { backItem } from "./backItem";
import { showFoePortrait } from "./foePortrait";
import { stageAccent } from "./stageAccent";

const PICTURE = { width: 92, height: 84 } as const;

const ROLE_NAME = {
  fighter: "Fighter",
  guard: "Guard",
  brute: "Brute",
  flyer: "Flyer",
  caster: "Caster",
} as const;

interface Page {
  type: EnemyType;
  name: string;
  role: string;
}

function pagesOf(stage: StageDef): Page[] {
  const marching = stage.ladder.map(({ foe }) => ({
    type: foe,
    name: ENEMIES[foe].name,
    role: ROLE_NAME[kindOf(foe).duel.role],
  }));
  const mini = marching.some((page) => page.type === stage.mini.base)
    ? []
    : [{ type: stage.mini.base, name: stage.mini.name, role: "Mini boss" }];
  return [...marching, ...mini, { type: stage.boss, name: ENEMIES[stage.boss].name, role: "Boss" }];
}

function foeCard({ type, name, role }: Page, slain: number): HTMLElement {
  const met = slain > 0;
  const card = el("article", "foe-card");
  card.toggleAttribute("data-unmet", !met);
  const art = el("span", "foe-art");
  const picture = el("img", "");
  picture.alt = "";
  showFoePortrait(picture, type, PICTURE);
  art.append(picture);
  const body = el("span", "foe-body");
  const head = el("span", "foe-head");
  head.append(el("b", "foe-name", met ? name : "???"), el("small", "", role));
  body.append(head);
  if (met) {
    body.append(
      el("span", "foe-note", FOE_NOTES[type] ?? ""),
      el("span", "foe-slain", `${slain.toLocaleString("en-US")} slain`),
    );
  }
  card.append(art, body);
  return card;
}

export function bestiaryScreen(): MenuView {
  const { foes } = goalSource().stats;
  const scroll = el("div", "menu-scroll rows bestiary");
  scroll.tabIndex = 0;
  scroll.dataset.nav = "";
  let met = 0;
  let all = 0;
  for (const id of STAGE_ORDER) {
    const stage = STAGES[id];
    const pages = pagesOf(stage);
    const seen = pages.filter((page) => (foes[page.type] ?? 0) > 0).length;
    met += seen;
    all += pages.length;
    const box = el("section", "list-section");
    box.style.setProperty("--accent", stageAccent(id));
    const cards = el("div", "foe-cards");
    cards.append(...pages.map((page) => foeCard(page, foes[page.type] ?? 0)));
    box.append(el("h3", "", `${stage.name}  ${seen} / ${pages.length}`), cards);
    scroll.append(box);
  }
  const content = el("div", "menu-sub");
  content.append(scroll, backItem());
  return { title: "Bestiary", subtitle: `${met} of ${all} foes met`, content };
}
