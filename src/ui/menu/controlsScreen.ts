import { form } from "../../combat";
import { BUTTON_NAME, CARDS_AWAY_TEXT, KEYMAP, MOVE_TEXT, SYSTEM_TEXT } from "../../constants/input";
import { character } from "../../game/state";
import type { FormDef } from "../../types/form";
import type { InputAction } from "../../types/input";
import type { MenuView } from "../../types/menu";
import { keysByAction } from "../../utils/keymap";
import { touchLegend } from "../touch/touchLegend";
import { backItem } from "./backItem";
import { keycap } from "./keycap";

function section(heading: string, rows: readonly [HTMLElement, string][]): HTMLElement {
  const box = document.createElement("section");
  box.className = "controls";
  const h = document.createElement("h3");
  h.textContent = heading;
  const list = document.createElement("dl");
  for (const [keys, text] of rows) {
    const dt = document.createElement("dt");
    dt.append(keys);
    const dd = document.createElement("dd");
    dd.textContent = text;
    list.append(dt, dd);
  }
  box.append(h, list);
  return box;
}

function capsOf(codes: readonly string[]): HTMLElement {
  const caps = document.createElement("span");
  caps.className = "caps";
  caps.append(...codes.filter((code) => code !== "ShiftRight").map(keycap));
  return caps;
}

function actionText(action: InputAction, formDef: FormDef): string {
  if (action in MOVE_TEXT) {
    return MOVE_TEXT[action as keyof typeof MOVE_TEXT];
  }
  if (action in SYSTEM_TEXT) {
    return SYSTEM_TEXT[action as keyof typeof SYSTEM_TEXT];
  }
  const button = action as keyof typeof BUTTON_NAME;
  return `${BUTTON_NAME[button]}: ${formDef.buttons[button]}`;
}

function keyboardRows(formDef: FormDef): [HTMLElement, string][] {
  const rows = [...keysByAction(KEYMAP)].map(([action, codes]): [HTMLElement, string] => [
    capsOf(codes),
    actionText(action, formDef),
  ]);
  return [...rows, [capsOf(["Escape"]), CARDS_AWAY_TEXT]];
}

export function controlsScreen(): MenuView {
  const coarse = matchMedia("(any-pointer: coarse)").matches;
  const keyboard = !coarse || matchMedia("(any-pointer: fine)").matches;
  const formDef = form();
  const scroll = document.createElement("div");
  scroll.className = "menu-scroll";
  if (coarse) {
    scroll.append(section("Touch", touchLegend(formDef)));
  }
  if (keyboard) {
    scroll.append(section("Keyboard", keyboardRows(formDef)));
  }
  const content = document.createElement("div");
  content.className = "menu-sub";
  content.append(scroll, backItem());
  return {
    title: "Controls",
    subtitle: `${character.name}, ${formDef.name}`,
    content,
  };
}
