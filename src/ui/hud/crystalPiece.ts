import { crystalWatch, isAdventure } from "../../game/adventure";
import { guestCrystal } from "../../game/coop/guestCrystal";
import { game } from "../../game/state";
import { setWatchReach } from "../../scene/hudReach";
import type { CrystalWatch } from "../../types/defense";
import { minutesSeconds } from "../../utils/runReport";
import { changeGate } from "../changeGate";
import { byId } from "../dom";
import { artBoxInStage } from "../stageArt";

const top = byId("hudTop");
const watch = byId("crystalWatch");
const clock = byId("crystalClock");
const fill = byId("crystalFill");
const trail = byId("crystalTrail");
const meter = byId("crystalMeter");
const surge = byId("surge");
const surgeFill = byId("surgeFill");
const changed = changeGate();

export function measureCrystalWatch(): void {
  setWatchReach(watch.hidden ? null : artBoxInStage(top));
}

export const crystalView = (): CrystalWatch | null => (isAdventure() ? crystalWatch(game.t) : guestCrystal());

export function updateCrystalPiece(): void {
  const view = crystalView();
  const left = Math.ceil(view?.secondsLeft ?? 0);
  const charge = view?.charge === undefined ? -1 : Math.round(view.charge * 100);
  const share = Math.round((view?.share ?? 0) * 400) / 400;
  if (!changed(!!view, left, share, view?.low, view?.struck, charge, view?.ready)) return;
  const toggled = watch.hidden !== !view;
  watch.hidden = !view;
  if (view) clock.textContent = minutesSeconds(left);
  if (toggled) measureCrystalWatch();
  if (!view) return;
  fill.style.width = `${share * 100}%`;
  trail.style.width = `${share * 100}%`;
  meter.setAttribute("aria-valuenow", String(Math.round(share * 100)));
  watch.classList.toggle("low", view.low);
  watch.classList.toggle("struck", view.struck);
  watch.classList.toggle("surge-ready", !!view.ready);
  surge.hidden = charge < 0;
  surgeFill.style.width = `${Math.max(0, charge)}%`;
}
