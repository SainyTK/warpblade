import { atlasIconUrl } from "./atlasIcon";
import { el } from "./dom";

export function bondIcon(id: string): HTMLImageElement {
  const icon = el("img", "bond-icon");
  icon.alt = "";
  icon.src = atlasIconUrl(id);
  return icon;
}
