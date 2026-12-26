import "./journey.css";
import "./listRows.css";
import { MOST_VOWS, VOWS } from "../../constants/vows";
import { sfx } from "../../services/audio";
import { paidFor } from "../../store/bonds";
import type { VowDef } from "../../types/bond";
import type { MenuView } from "../../types/menu";
import { bondIcon } from "../bondIcon";
import { el } from "../dom";
import { chosenVows, toggleVow } from "./chosenVows";
import { menuItem } from "./menuItem";
import { showScreen } from "./menuState";
import { shakeNode } from "./shakeNode";

export const payText = (): string => `+${Math.round(paidFor(chosenVows()) * 100)}% gold and Mastery`;

function vowRow(vow: VowDef, changed: () => void): HTMLButtonElement {
  const row = el("button", "list-row vow-row");
  row.type = "button";
  row.dataset.nav = "";
  const icon = el("span", "row-icon");
  icon.append(bondIcon(vow.id));
  const body = el("span", "row-body");
  body.append(el("span", "row-name", vow.name), el("span", "row-text", vow.text));
  row.append(icon, body, el("span", "vow-pay", `+${Math.round(vow.pay * 100)}%`));
  const show = (): void => {
    const on = chosenVows().includes(vow.id);
    row.dataset.on = String(on);
    row.setAttribute("aria-pressed", String(on));
  };
  row.addEventListener("click", () => {
    if (!toggleVow(vow.id)) {
      sfx.denied();
      shakeNode(row);
      return;
    }
    show();
    changed();
  });
  show();
  return row;
}

export function vowsScreen(): MenuView {
  const content = el("div", "menu-sub");
  const scroll = el("div", "menu-scroll rows");
  const total = (): string => (chosenVows().length ? payText() : "No Vows sworn");
  const pay = el("p", "vow-total", total());
  const list = el("div", "vow-list");
  list.append(
    ...VOWS.map((vow) =>
      vowRow(vow, () => {
        pay.textContent = total();
      }),
    ),
  );
  scroll.append(list);
  const done = menuItem("Done", () => showScreen("stage"));
  done.classList.add("menu-back");
  content.append(scroll, pay, done);
  return { title: "Vows", subtitle: `Swear up to ${MOST_VOWS}. Each makes the stage harder and pays more.`, content };
}
