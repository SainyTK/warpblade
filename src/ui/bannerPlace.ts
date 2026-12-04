import { BANNER_BELOW_HUD } from "../constants/banner";
import { H } from "../constants/stage";
import { byId } from "./dom";

const stage = byId("stage");
const hud = stage.querySelector<HTMLElement>(".hud");

/** over the stage the plate starts below the HUD, which grows as the build fills; elsewhere it keeps its CSS place */
export function placeBanner(banner: HTMLElement): void {
  if (!hud || document.body.dataset.hud !== "inside") {
    banner.style.removeProperty("--below-hud");
    return;
  }
  const box = stage.getBoundingClientRect();
  const artPx = box.height / H;
  const rows = Math.ceil((hud.getBoundingClientRect().bottom - box.top) / artPx) + BANNER_BELOW_HUD;
  banner.style.setProperty("--below-hud", `calc(var(--art) * ${rows})`);
}
