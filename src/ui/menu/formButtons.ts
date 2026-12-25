import { BUTTON_ORDER } from "../../constants/input";
import type { FormDef } from "../../types/form";
import { buttonMark } from "../buttonMark";
import { el } from "../dom";

export function formButtons(f: FormDef): HTMLElement {
  const list = el("dl", "form-buttons");
  list.setAttribute("aria-label", `${f.name} buttons`);
  for (const b of BUTTON_ORDER) {
    const key = el("dt", "");
    const mark = buttonMark(b, f.look.accent);
    if (mark.tagName === "KBD") {
      mark.classList.add("cap");
    }
    key.append(mark);
    list.append(key, el("dd", "", f.buttons[b]));
  }
  return list;
}
