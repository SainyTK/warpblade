import { burstReady, kit } from "../../combat";
import { BURST } from "../../constants/duel";
import { BUTTON_KEY, BUTTON_ORDER } from "../../constants/input";
import { character, hero } from "../../game/state";
import type { HeroKit } from "../../types/kit";
import type { Button } from "../../types/moves";
import { buttonCost } from "../../utils/buttonCost";
import { buttonMoveName } from "../../utils/buttonMoves";
import { changeGate } from "../changeGate";
import { byId, el } from "../dom";
import { replay } from "../replay";

interface ButtonSlot {
  button: Button;
  root: HTMLElement;
  name: HTMLElement;
}

const bar = byId("skillBar");
const slots: ButtonSlot[] = BUTTON_ORDER.map((button) => {
  const root = el("span", "button-slot");
  root.dataset.button = button;
  const key = el("kbd", "");
  key.textContent = BUTTON_KEY[button];
  const name = el("span", "button-name");
  root.append(key, name);
  return { button, root, name };
});
bar.replaceChildren(...slots.map((s) => s.root));
const namesChanged = changeGate();
const stateChanged = changeGate();
let denied = { energy: 0, burst: 0, core: 0 };

function showNames(k: HeroKit): void {
  if (!namesChanged(character.id, hero.form)) {
    return;
  }
  for (const s of slots) {
    s.name.textContent = buttonMoveName(k, s.button);
  }
}

function jolt(button: Button): void {
  const slot = slots.find((s) => s.button === button);
  if (slot) {
    replay(slot.root, "deny");
  }
}

function showDenials(): void {
  if (hero.denied.energy > denied.energy) {
    jolt("skill");
  }
  if (hero.denied.burst > denied.burst) {
    jolt("burst");
  }
  if (hero.denied.core > denied.core) {
    jolt("core");
  }
  denied = { ...hero.denied };
}

export function updateButtonRow(): void {
  const k = kit();
  showNames(k);
  showDenials();
  const short = hero.energy < buttonCost(k, "skill");
  const full = burstReady();
  if (!stateChanged(short, full, Math.floor(hero.burst))) {
    return;
  }
  for (const s of slots) {
    s.root.classList.toggle("short", (s.button === "skill" && short) || (s.button === "burst" && !full));
  }
  const burst = slots[slots.length - 1].root;
  burst.style.setProperty("--burst", String(Math.min(1, hero.burst / BURST.full)));
  burst.classList.toggle("ready", full);
}
