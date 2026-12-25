import { bossCardView } from "../../game/bossFight";
import { game } from "../../game/state";
import { changeGate } from "../changeGate";
import { byId } from "../dom";
import { placeBanner } from "./bannerPlace";

const banner = byId("banner");
const changed = changeGate();

export function updateBanner(): void {
  const shown = game.banner.time > 0 && !bossCardView();
  if (!changed(shown, game.banner.text)) return;
  if (!shown) {
    banner.classList.remove("show");
    return;
  }
  banner.textContent = game.banner.text;
  placeBanner(banner);
  banner.classList.add("show");
}
