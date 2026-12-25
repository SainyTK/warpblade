import { BUTTON_KEY, BUTTON_NAME, BUTTON_ORDER } from "../../constants/input";
import type { FormDef } from "../../types/form";
import { el } from "../dom";

export function formButtons(f: FormDef): HTMLElement {
  const list = el("dl", "form-buttons");
  list.setAttribute("aria-label", `${f.name} buttons`);
  for (const b of BUTTON_ORDER) {
    const key = el("dt", "");
    const cap = el("kbd", "cap", BUTTON_KEY[b]);
    cap.title = BUTTON_NAME[b];
    key.append(cap);
    list.append(key, el("dd", "", f.buttons[b]));
  }
  return list;
}
