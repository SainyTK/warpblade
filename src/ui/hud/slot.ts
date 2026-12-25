import { SLOT_SECONDS_FROM, SLOT_SWEEP_STEPS } from "../../constants/hud";
import { changeGate } from "../changeGate";
import { el } from "../dom";
import { replay } from "../replay";
import { iconUrl } from "../skills/icons/iconImage";

export interface Slot {
  root: HTMLElement;
  face(icon: string, label: string): void;
  key(text: string): void;
  recharge(left: number, seconds: number): void;
  mark(name: string, on: boolean): void;
  jolt(): void;
}

export function createSlot(root: HTMLElement): Slot {
  const icon = el("img", "slot-icon");
  icon.alt = "";
  const sweep = el("i", "slot-sweep");
  const wait = el("b", "slot-wait");
  const key = el("kbd", "slot-key");
  root.append(icon, sweep, wait, key);
  const faceChanged = changeGate();
  const keyChanged = changeGate();
  const waitChanged = changeGate();
  let shown = SLOT_SWEEP_STEPS;
  return {
    root,
    face(id, label) {
      if (!faceChanged(id, label)) return;
      icon.src = iconUrl(id);
      root.setAttribute("aria-label", label);
    },
    key(text) {
      if (!keyChanged(text)) return;
      key.textContent = text;
      key.hidden = !text;
    },
    recharge(left, seconds) {
      const whole = seconds >= SLOT_SECONDS_FROM ? String(Math.ceil(seconds)) : "";
      if (waitChanged(whole)) wait.textContent = whole;
      const charge = SLOT_SWEEP_STEPS - Math.ceil(left * SLOT_SWEEP_STEPS);
      if (charge === shown) return;
      const ready = charge === SLOT_SWEEP_STEPS;
      root.classList.toggle("wait", !ready);
      root.style.setProperty("--charged", String(charge / SLOT_SWEEP_STEPS));
      if (ready) replay(root, "ready");
      shown = charge;
    },
    mark(name, on) {
      if (root.classList.contains(name) !== on) root.classList.toggle(name, on);
    },
    jolt() {
      replay(root, "deny");
    },
  };
}
