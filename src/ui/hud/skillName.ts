import { byId } from "../dom";
import { replay } from "../replay";

const name = byId("skillName");

export function showSkillName(text: string, over: HTMLElement | undefined): void {
  if (!over) return;
  name.textContent = text;
  name.style.setProperty("--at", `${over.offsetLeft + over.offsetWidth / 2}px`);
  name.style.setProperty("--tint", over.style.getPropertyValue("--tint"));
  replay(name, "show");
}
