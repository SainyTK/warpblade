import { FACE_PIXELS } from "../../constants/portrait";
import type { Discovery, UnlockDef, UnlockReward } from "../../types/unlock";
import { BASE_FORM } from "../../utils/forms";
import { atlasIconUrl } from "../atlasIcon";
import { pixelIconUrl } from "../pixelIconUrl";
import { showPortrait } from "../portrait";

const GEM_ROWS = ["...E...", "..ECE..", ".ECCSE.", "ECGCSSE", ".ECCSE.", "..ECE..", "...E..."];

const gemUrl = (hyper: boolean): string =>
  pixelIconUrl(`gem:${hyper}`, GEM_ROWS, {
    E: 0x0a0612,
    C: hyper ? 0xff7ae0 : 0x7fe3ff,
    S: hyper ? 0xb0408c : 0x3c8cb4,
    G: 0xffffff,
  });

function fill(img: HTMLImageElement, reward: UnlockReward): void {
  if (reward.kind === "hero") {
    showPortrait(img, reward.hero, BASE_FORM, "face", FACE_PIXELS);
    return;
  }
  if (reward.kind === "stage" || reward.kind === "hyper") {
    img.src = gemUrl(reward.kind === "hyper");
    return;
  }
  img.src = atlasIconUrl(reward.kind === "pickTool" ? reward.tool : reward.item);
}

export function iconImage(url: string, cls = ""): HTMLImageElement {
  const img = document.createElement("img");
  img.className = cls;
  img.src = url;
  img.alt = "";
  img.width = 16;
  img.height = 16;
  return img;
}

export function unlockIcon(def: UnlockDef, cls = ""): HTMLImageElement {
  const img = iconImage("", cls);
  fill(img, def.reward);
  return img;
}

export const discoveryIcon = (d: Discovery, cls = ""): HTMLImageElement => unlockIcon(d.unlock, cls);
