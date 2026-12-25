import { figureParts } from "../../utils/cardLine";
import { el } from "../dom";

export function figureText(cls: string, line: string): HTMLSpanElement {
  const box = el("span", cls);
  box.append(...figureParts(line).map((part) => (part.figure ? el("b", "", part.text) : part.text)));
  return box;
}
