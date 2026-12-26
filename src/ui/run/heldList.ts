import "./heldList.css";
import { form } from "../../combat";
import { character, progress } from "../../game/state";
import { heldPacts, pactById, swornVows, vowById } from "../../store/bonds";
import { bondIcon } from "../bondIcon";
import { el } from "../dom";
import { ascensionIcon } from "../menu/formIcon";
import { techniqueBadge } from "../techniqueBadge";

function techniqueRows(): HTMLElement[] {
  const accent = form().look.accent;
  return Object.entries(progress.build.techniques).flatMap(([id, rank]) => {
    const t = character.forms.techniques.find((d) => d.id === id);
    if (!t) {
      return [];
    }
    const row = el("li", "held-entry");
    row.append(
      techniqueBadge(character.id, t, rank, accent),
      el("span", "held-name", t.name),
      el("span", "held-mark", t.target),
    );
    return [row];
  });
}

function ascensionRow(): HTMLElement[] {
  const a = character.forms.ascensions.find((d) => d.id === progress.build.ascension);
  if (!a) {
    return [];
  }
  const row = el("li", "held-entry");
  row.dataset.gold = "";
  row.append(
    ascensionIcon(character.id, a.id, form().look.accent),
    el("span", "held-name", a.name),
    el("span", "held-mark", "Ascension"),
  );
  return [row];
}

function bondRow(id: string, name: string, mark: string): HTMLElement {
  const row = el("li", "held-entry");
  row.append(bondIcon(id), el("span", "held-name", name), el("span", "held-mark", mark));
  return row;
}

const bondRows = (): HTMLElement[] => [
  ...heldPacts().map((id) => bondRow(id, pactById(id)?.name ?? id, "Pact")),
  ...swornVows().map((id) => bondRow(id, vowById(id)?.name ?? id, "Vow")),
];

export function heldList(): HTMLElement {
  const box = el("section", "held-list");
  box.setAttribute("aria-label", "Held this run");
  const rows = [...ascensionRow(), ...techniqueRows(), ...bondRows()];
  const list = el("ul", "held-group");
  list.append(...rows);
  box.append(el("h3", "held-title", form().name), list);
  return box;
}
