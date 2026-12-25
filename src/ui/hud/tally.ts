import { STAGE_WAVES } from "../../constants/waves";
import { isAdventure } from "../../game/adventure";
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
  if (isAdventure()) return "";
  if (isTraining()) return "TRAINING GROUND";
  if (inRoom()) return roomView().status.toUpperCase();
  return game.wave > 0 ? `WAVE ${game.wave}/${STAGE_WAVES}` : "";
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
