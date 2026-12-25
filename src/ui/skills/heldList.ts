import "./heldList.css";
import { ELEMENT_ORDER, ELEMENTS } from "../../constants/elements";
import { MASTERY_KIND } from "../../constants/skillLabels";
import { character, progress } from "../../game/state";
import { ARTS } from "../../stages/arts";
import type { Build } from "../../types/build";
import type { ArtId } from "../../types/campaign";
import { rateFigure } from "../../utils/pacts";
import { resonanceRanks } from "../../utils/resonance";
import { skillOf, skillRank } from "../../utils/skills";
import { el } from "../dom";
import { iconUrl, skillIcon } from "./icons/iconImage";

interface Held {
  icon: string;
  name: string;
  mark: string;
  gold: boolean;
}

function heldSkills(build: Build): Held[] {
  return Object.entries(build.skills).map(([id, level]) => {
    const def = skillOf(character, id);
    const gold = build.evolved.includes(id);
    const mastery = build.mastery[id] ?? 0;
    return {
      icon: skillIcon(id, gold),
      name: (gold ? def?.evolution.name : def?.name) ?? id,
      mark: mastery ? `${MASTERY_KIND} ${mastery}` : gold ? "Evolved" : `Rank ${skillRank(level)}`,
      gold,
    };
  });
}

const heldArts = (build: Build): Held[] =>
  (Object.entries(build.arts) as [ArtId, number][]).map(([id, level]) => ({
    icon: `art_${id}`,
    name: ARTS[id].name,
    mark: `Rank ${level}`,
    gold: false,
  }));

function heldElements(build: Build): Held[] {
  const ranks = resonanceRanks(build, character, ARTS);
  return ELEMENT_ORDER.filter((id) => ranks[id] > 0).map((id) => ({
    icon: `el_${id}`,
    name: ELEMENTS[id].name,
    mark: String(ranks[id]),
    gold: false,
  }));
}

function entry({ icon, name, mark, gold }: Held): HTMLElement {
  const row = el("li", "held-entry");
  row.toggleAttribute("data-gold", gold);
  const img = el("img", "");
  img.alt = "";
  img.src = iconUrl(icon);
  row.append(img, el("span", "held-name", name), el("span", "held-mark", mark));
  return row;
}

function group(title: string, held: readonly Held[]): HTMLElement[] {
  if (!held.length) return [];
  const list = el("ul", "held-group");
  list.append(...held.map(entry));
  return [el("h3", "held-title", title), list];
}

function hpRate(): HTMLElement[] {
  const rate = progress.hpPerSecond;
  if (!rate) return [];
  const line = el("p", "held-rate", `${rate < 0 ? "Drains" : "Regains"} ${rateFigure(rate)} HP/s`);
  line.toggleAttribute("data-drain", rate < 0);
  return [line];
}

export function heldList(build: Build): HTMLElement {
  const box = el("section", "held-list");
  box.setAttribute("aria-label", "Held this run");
  box.append(
    ...group("Skills", heldSkills(build)),
    ...hpRate(),
    ...group("Rift Arts", heldArts(build)),
    ...group("Resonance", heldElements(build)),
  );
  box.hidden = !box.childElementCount;
  return box;
}
