import { RAMP_NAMES } from "./demos";
import type { LabPlayer } from "./labPlayer";
import type { Demo } from "./types";

const element = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text = "",
  className = "",
): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
};

export function demoButtons(root: HTMLElement, demos: readonly Demo[], player: LabPlayer): void {
  const groups = [...new Set(demos.map((d) => d.group))];
  for (const group of groups) {
    const box = element("section", "", "group");
    box.append(element("h2", group));
    const row = element("div", "", "row");
    for (const demo of demos.filter((d) => d.group === group)) {
      const button = element("button", demo.name);
      button.addEventListener("click", () => {
        player.play(demo);
        for (const b of root.querySelectorAll("button.on")) {
          b.classList.remove("on");
        }
        button.classList.add("on");
      });
      row.append(button);
    }
    box.append(row);
    root.append(box);
  }
}

export function settingsBar(root: HTMLElement, player: LabPlayer): void {
  const s = player.settings;
  const ramp = element("select");
  for (const name of RAMP_NAMES) {
    const option = element("option", name);
    option.selected = name === s.ramp;
    ramp.append(option);
  }
  ramp.addEventListener("change", () => {
    s.ramp = ramp.value as typeof s.ramp;
  });
  const speed = element("select");
  for (const value of [1, 0.5, 0.25, 0.1]) {
    speed.append(element("option", `${value}x`));
  }
  speed.addEventListener("change", () => {
    s.speed = Number.parseFloat(speed.value);
  });
  const toggle = (label: string, read: () => boolean, write: (on: boolean) => void) => {
    const button = element("button", label, read() ? "on" : "");
    button.addEventListener("click", () => {
      write(!read());
      button.classList.toggle("on", read());
    });
    return button;
  };
  root.append(
    element("span", "Ramp"),
    ramp,
    element("span", "Speed"),
    speed,
    toggle(
      "Face left",
      () => s.face < 0,
      (on) => {
        s.face = on ? -1 : 1;
      },
    ),
    toggle(
      "Overlay",
      () => s.overlay,
      (on) => {
        s.overlay = on;
      },
    ),
    toggle(
      "Loop",
      () => s.loop,
      (on) => {
        s.loop = on;
      },
    ),
  );
}
