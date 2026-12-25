import "./listRows.css";
import "../achievements/achievements.css";
import "../unlocks/unlocks.css";
import { ARMORY_ITEMS } from "../../constants/armory";
import { CHARACTERS } from "../../heroes/roster";
import { endingRecord } from "../../store/ending";
import { MASTERY_SECRET } from "../../store/mastery";
import { hasSeen } from "../../store/seen";
import { itemUnlock } from "../../store/unlocks";
import type { ArmoryItem } from "../../types/armory";
import type { CharacterDef } from "../../types/character";
import type { AscensionDef, FormDef, TechniqueDef } from "../../types/form";
import type { MenuView } from "../../types/menu";
import { BASE_FORM, formOf } from "../../utils/forms";
import { ascensionSeenId, formSeenId, techniqueSeenId } from "../../utils/seen";
import { atlasIconUrl } from "../atlasIcon";
import { techniqueBadge } from "../techniqueBadge";
import { type CodexEntry, codexRow } from "../unlocks/codexRow";
import { unlockEntry } from "../unlocks/unlockEntry";
import { iconImage } from "../unlocks/unlockIcon";
import { backItem } from "./backItem";
import { ascensionIcon, formIcon } from "./formIcon";
import { menuItem } from "./menuItem";
import { showScreen } from "./menuState";

function section(heading: string, rows: readonly HTMLElement[]): HTMLElement {
  const box = document.createElement("section");
  box.className = "list-section";
  const h = document.createElement("h3");
  h.textContent = heading;
  box.append(h, ...rows);
  return box;
}

const itemEntry = (item: ArmoryItem): CodexEntry =>
  unlockEntry(itemUnlock(item.id), { icon: iconImage(atlasIconUrl(item.id)), name: item.name, text: item.levelText });

function formEntry(c: CharacterDef, f: FormDef): CodexEntry {
  const icon = formIcon(c.id, f.id);
  if (f.id === BASE_FORM || hasSeen(formSeenId(c.id, f.id))) {
    return { state: "found", icon, name: f.name, text: f.blurb };
  }
  return { state: "locked", icon, name: f.name, hint: "Advance into it at level 8" };
}

function techniqueEntry(c: CharacterDef, t: TechniqueDef): CodexEntry {
  const accent = formOf(c, t.form ?? BASE_FORM).look.accent;
  const icon = techniqueBadge(c.id, t, 2, accent);
  const owner = t.form ? `${formOf(c, t.form).name}. ` : "";
  if (hasSeen(techniqueSeenId(t.id))) {
    return { state: "found", icon, name: t.name, text: `${owner}${t.target}: ${t.ranks.join(" ")}` };
  }
  const hint = t.secret ? `${owner}Opens at Mastery ${MASTERY_SECRET}` : `${owner}Take it in a run`;
  return { state: "locked", icon, name: t.secret ? undefined : t.name, hint };
}

function ascensionEntry(c: CharacterDef, a: AscensionDef): CodexEntry {
  const owner = formOf(c, a.form);
  const icon = ascensionIcon(c.id, a.id, owner.look.accent);
  if (hasSeen(ascensionSeenId(a.id))) {
    return { state: "found", icon, name: a.name, text: `${owner.name}. ${a.text}` };
  }
  return { state: "locked", icon, name: a.name, hint: `${owner.name}. Ascend at level 22` };
}

function heroRows(c: CharacterDef): HTMLElement[] {
  return [
    ...[c.forms.base, ...c.forms.classes].map((f) => codexRow(formEntry(c, f))),
    ...c.forms.techniques.map((t) => codexRow(techniqueEntry(c, t), true)),
    ...c.forms.ascensions.map((a) => codexRow(ascensionEntry(c, a), true)),
  ];
}

function endingEntry(): HTMLElement {
  const item = menuItem("The ending", () => showScreen("ending"));
  item.dataset.opens = "ending";
  return section("Story", [item]);
}

export function codexScreen(): MenuView {
  const items = ARMORY_ITEMS.map((item) => codexRow(itemEntry(item)));
  const heroes = CHARACTERS.map((c) => ({ c, rows: heroRows(c) }));
  const scroll = document.createElement("div");
  scroll.className = "menu-scroll rows";
  scroll.append(section("Armory", items), ...heroes.map(({ c, rows }) => section(c.name, rows)));
  if (endingRecord()) {
    scroll.prepend(endingEntry());
  }
  const counted = [...items, ...heroes.flatMap(({ rows }) => rows)];
  const count = counted.filter((row) => row.dataset.state === "found").length;
  const content = document.createElement("div");
  content.className = "menu-sub";
  content.append(scroll, backItem());
  return { title: "Codex", subtitle: `${count} of ${counted.length} found`, content };
}
