import type { Achievement } from "../../types/achievement";
import type { Discovery } from "../../types/unlock";
import { discoveryLabel, discoveryName } from "../../utils/unlocks";
import { medalIcon } from "../achievements/medalIcon";
import { coinIcon } from "../coinIcon";
import { el } from "../dom";
import { discoveryIconUrl, iconImage } from "../unlocks/unlockIcon";

const SHOWN = 6;

function gain(icon: HTMLElement, name: string, detail: string, kind: string): HTMLElement {
  const row = el("li", "gain");
  row.dataset.kind = kind;
  row.append(icon, el("span", "gain-name", name), el("small", "", detail));
  return row;
}

export function gainList(
  coins: number,
  bank: number,
  achievements: readonly Achievement[],
  found: readonly Discovery[],
): HTMLElement {
  const extra = [
    ...found.map((d) => gain(iconImage(discoveryIconUrl(d)), discoveryName(d), discoveryLabel(d).list, "found")),
    ...achievements.map((a) => gain(medalIcon(true), a.name, `+${a.reward} gold`, "achievement")),
  ];
  const list = el("ul", "gains");
  list.append(
    gain(coinIcon(), `+${coins} gold`, `Bank ${bank.toLocaleString("en-US")}`, "gold"),
    ...extra.slice(0, SHOWN),
  );
  if (extra.length > SHOWN) list.append(el("li", "gain-more", `and ${extra.length - SHOWN} more`));
  return list;
}
