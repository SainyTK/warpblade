import { sfx } from "../../services/audio";
import type { MenuCommand } from "../../types/input";

/** Moving through a menu screen: the entries marked data-nav, in document order. */
const adjusters = new WeakMap<HTMLElement, (step: -1 | 1) => void>();
/** how far Up and Down scroll a screen that has only one entry to move to */
const SCROLL_STEP = 48;

/** left and right change this entry's value */
export function onAdjust(el: HTMLElement, adjust: (step: -1 | 1) => void): void {
  adjusters.set(el, adjust);
}

const entries = (body: HTMLElement): HTMLElement[] => [...body.querySelectorAll<HTMLElement>("[data-nav]")];

export function focusEntry(el: HTMLElement | undefined): void {
  el?.focus({ preventScroll: true });
  el?.scrollIntoView({ block: "nearest" });
}

function neighbour(list: readonly HTMLElement[], from: HTMLElement, command: "up" | "down" | "left" | "right") {
  const here = from.getBoundingClientRect();
  const x = here.left + here.width / 2;
  const y = here.top + here.height / 2;
  const level = command === "left" || command === "right";
  const sign = command === "up" || command === "left" ? -1 : 1;
  let best: { el: HTMLElement; far: number; aside: number } | undefined;
  for (const el of list) {
    if (el === from) continue;
    const box = el.getBoundingClientRect();
    const dx = box.left + box.width / 2 - x;
    const dy = box.top + box.height / 2 - y;
    const far = Math.round((level ? dx : dy) * sign);
    const aside = Math.abs(level ? dy : dx);
    if (far < 2 || (level && aside > here.height / 2)) continue;
    if (!best || far < best.far || (far === best.far && aside < best.aside)) best = { el, far, aside };
  }
  return best?.el;
}

const inOneRow = (list: readonly HTMLElement[]): boolean =>
  list.every((el) => Math.abs(el.getBoundingClientRect().top - list[0].getBoundingClientRect().top) < 2);

/** run a menu key; back is the screen's own way out */
export function runMenuCommand(body: HTMLElement, command: MenuCommand, repeat: boolean, back: () => void): void {
  const list = entries(body);
  const here = list.indexOf(document.activeElement as HTMLElement);
  const current = list[here];
  if (command === "up" || command === "down") {
    const step = command === "up" ? -1 : 1;
    const scroller = body.querySelector<HTMLElement>(".menu-scroll");
    sfx.menuMove();
    if (scroller && current && inOneRow(list)) {
      scroller.scrollBy({ top: step * SCROLL_STEP });
      return;
    }
    focusEntry(current ? (neighbour(list, current, command) ?? list.at(step === 1 ? 0 : -1)) : list[0]);
    return;
  }
  if (command === "left" || command === "right") {
    const adjust = current && adjusters.get(current);
    const beside = adjust || !current ? undefined : neighbour(list, current, command);
    if (!adjust && !beside) return;
    sfx.menuMove();
    if (adjust) adjust(command === "left" ? -1 : 1);
    else focusEntry(beside);
    return;
  }
  if (repeat) return;
  if (command === "select") {
    if (current) sfx.menuConfirm();
    current?.click();
    return;
  }
  back();
}
