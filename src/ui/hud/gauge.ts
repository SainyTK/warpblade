import { heroGauge } from "../../combat";
import type { GaugeView } from "../../types/moves";
import { changeGate } from "../changeGate";
import { byId, el } from "../dom";

const box = byId("gauge");
const label = el("small", "gauge-label");
const track = el("span", "gauge-track");
box.append(label, track);
const changed = changeGate();

const share = (value: number, max: number): number => Math.max(0, Math.min(1, max > 0 ? value / max : 0));

function showPips(view: Extract<GaugeView, { kind: "pips" }>): void {
  const count = Math.max(0, Math.round(view.max));
  while (track.childElementCount < count) {
    track.append(el("i", ""));
  }
  while (track.childElementCount > count) {
    track.lastElementChild?.remove();
  }
  [...track.children].forEach((pip, i) => {
    pip.classList.toggle("on", i < view.value);
    pip.classList.toggle("hot", view.hot !== undefined && i < view.hot);
  });
}

function showBar(view: Extract<GaugeView, { kind: "bar" | "balance" }>): void {
  if (!track.querySelector(".fill")) {
    track.replaceChildren(el("i", "fill"));
  }
  if (view.kind === "balance") {
    const lean = Math.max(-1, Math.min(1, view.max > 0 ? view.value / view.max : 0));
    box.style.setProperty("--from", `${50 + Math.min(0, lean) * 50}%`);
    box.style.setProperty("--to", `${50 + Math.max(0, lean) * 50}%`);
    return;
  }
  box.style.setProperty("--from", "0%");
  box.style.setProperty("--to", `${share(view.value, view.max) * 100}%`);
  const marks = view.marks ?? [];
  const shown = [...track.querySelectorAll<HTMLElement>(".mark")];
  for (const [i, at] of marks.entries()) {
    const mark = shown[i] ?? track.appendChild(el("i", "mark"));
    mark.style.left = `${share(at, view.max) * 100}%`;
  }
  for (const extra of shown.slice(marks.length)) {
    extra.remove();
  }
}

export function updateGauge(): void {
  const view = heroGauge();
  const hot = view.kind === "pips" ? view.hot : view.kind === "bar" ? view.marks?.join() : 0;
  if (!changed(view.kind, view.label, Math.round(view.value * 20), view.max, view.lit, hot)) {
    return;
  }
  if (box.dataset.kind !== view.kind) {
    box.dataset.kind = view.kind;
    track.replaceChildren();
  }
  label.textContent = view.label;
  box.classList.toggle("lit", !!view.lit);
  box.setAttribute("aria-label", view.label);
  box.setAttribute("aria-valuenow", String(Math.round(view.value)));
  box.setAttribute("aria-valuemax", String(view.max));
  if (view.kind === "pips") {
    showPips(view);
  } else {
    showBar(view);
  }
}
