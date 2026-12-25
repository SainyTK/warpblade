import { game } from "../../game/state";
import { isTraining } from "../../game/training";
import { skillArtUrl } from "../../skillArt";
import { inRoom, roomView } from "../../store/coop";
import { changeGate } from "../changeGate";
import { coinIcon } from "../coinIcon";
import { byId } from "../dom";

const coins = byId("coinText");
const kills = byId("downCount");
const status = byId("wave");
const coinCount = byId("coinCount");
const killIcon = byId<HTMLImageElement>("killIcon");
const changed = changeGate();
let iconsShown = false;

function showIcons(): void {
  if (iconsShown) return;
  iconsShown = true;
  coinCount.prepend(coinIcon());
  killIcon.src = skillArtUrl("curse") ?? "";
}

function statusText(): string {
  if (isTraining()) return "TRAINING GROUND";
  return inRoom() ? roomView().status.toUpperCase() : "";
}

export function updateTally(): void {
  showIcons();
  const text = statusText();
  if (!changed(game.coins, game.kills, text)) return;
  coins.textContent = String(game.coins);
  kills.textContent = String(game.kills);
  status.textContent = text;
  status.hidden = !text;
}
