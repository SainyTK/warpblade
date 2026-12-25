import { BANNER_ABOVE_CRYSTAL, BANNER_BELOW_HUD, BANNER_FONT } from "../../constants/banner";
import { CRYSTAL } from "../../constants/defense";
import { GROUND, H } from "../../constants/stage";
import { byId } from "../dom";

const stage = byId("stage");
const hud = stage.querySelector<HTMLElement>(".hud");

/** the art row the plate must end above: the floating crystal's top, which also clears a standing hero's head */
const FLOOR_ROW = GROUND - CRYSTAL.floatY - CRYSTAL.height - BANNER_ABOVE_CRYSTAL;

function belowHud(banner: HTMLElement, box: DOMRect, artPx: number): void {
  if (!hud || document.body.dataset.hud !== "inside") {
    banner.style.removeProperty("--below-hud");
    return;
  }
  const rows = Math.ceil((hud.getBoundingClientRect().bottom - box.top) / artPx) + BANNER_BELOW_HUD;
  banner.style.setProperty("--below-hud", `calc(var(--art) * ${rows})`);
}

function fitAboveCrystal(banner: HTMLElement, floor: number): void {
  banner.style.removeProperty("--banner-font");
  let font = Number.parseFloat(getComputedStyle(banner).fontSize);
  while (banner.getBoundingClientRect().bottom > floor && font > BANNER_FONT.least) {
    font = Math.max(BANNER_FONT.least, font - BANNER_FONT.step);
    banner.style.setProperty("--banner-font", `${font}px`);
  }
}

/**
 * The plate starts below the HUD when the HUD sits over the stage, which grows as the build fills, and ends above
 * the crystal and the hero: when the room between is short, its text shrinks until it fits.
 */
export function placeBanner(banner: HTMLElement): void {
  const box = stage.getBoundingClientRect();
  const artPx = box.height / H;
  belowHud(banner, box, artPx);
  fitAboveCrystal(banner, box.top + FLOOR_ROW * artPx);
}
