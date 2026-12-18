import { WATCH_CLEARANCE } from "../constants/hudPlace";
import { crystalWatch, isAdventure } from "../game/adventure";
import { guestCrystal } from "../game/coop/guestCrystal";
import { game } from "../game/state";
import { setWatchReach } from "../scene/hudReach";
import type { PixelBox } from "../types/layout";
import { minutesSeconds } from "../utils/runReport";
import { watchNudge } from "../utils/watchNudge";
import { byId } from "./dom";
import { artBoxInStage } from "./stageArt";

const watch = byId("crystalWatch");
const clock = byId("crystalClock");
const fill = byId("crystalFill");
const meter = byId("crystalMeter");
const bars = byId("bars");
const tabs = byId("hudTabs");
let shown = "";

function pixelBox(el: Element): PixelBox {
  const { left, top, right, bottom } = el.getBoundingClientRect();
  return { left, top, right, bottom };
}

function placeWatch(): void {
  watch.style.removeProperty("--watch-x");
  watch.style.removeProperty("--watch-y");
  if (watch.hidden) return;
  const shown = [...tabs.querySelectorAll(".el")].map(pixelBox).filter((box) => box.right > box.left);
  const nudge = watchNudge(pixelBox(watch), pixelBox(clock), pixelBox(bars), shown, WATCH_CLEARANCE);
  if (nudge.x) watch.style.setProperty("--watch-x", `${nudge.x}px`);
  if (nudge.y) watch.style.setProperty("--watch-y", `${nudge.y}px`);
}

export function measureCrystalWatch(): void {
  placeWatch();
  setWatchReach(watch.hidden ? null : artBoxInStage(watch));
}

export function updateCrystalWatch(): void {
  const view = isAdventure() ? crystalWatch(game.t) : guestCrystal();
  const left = Math.ceil(view?.secondsLeft ?? 0);
  const key = view ? [left, Math.round(view.share * 200), view.low, view.struck].join() : "";
  if (key === shown) return;
  shown = key;
  const toggled = watch.hidden !== !view;
  watch.hidden = !view;
  if (view) clock.textContent = minutesSeconds(left);
  if (toggled) measureCrystalWatch();
  if (!view) return;
  fill.style.width = `${view.share * 100}%`;
  meter.setAttribute("aria-valuenow", String(Math.round(view.share * 100)));
  watch.classList.toggle("low", view.low);
  watch.classList.toggle("struck", view.struck);
}
