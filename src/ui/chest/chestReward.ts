import { form } from "../../combat";
import { REST } from "../../constants/growth";
import { character } from "../../game/state";
import type { ChestReward } from "../../types/build";
import { el } from "../dom";
import { techniqueBadge } from "../techniqueBadge";

const restLine = (): string => `HP +${Math.round(REST.hp * 100)}%, Energy filled.`;

function rewardBody(r: ChestReward): { badge: HTMLElement | null; name: string; line: string } {
  const t = r.type === "technique" ? character.forms.techniques.find((d) => d.id === r.id) : undefined;
  if (r.type === "rest" || !t) {
    return { badge: null, name: "Rest", line: restLine() };
  }
  return {
    badge: techniqueBadge(character.id, t, r.rank, form().look.accent),
    name: `${t.name}, rank ${r.rank}`,
    line: t.ranks[r.rank - 1],
  };
}

export function chestReward(r: ChestReward, index: number): HTMLElement {
  const body = rewardBody(r);
  const row = el("li", "chest-reward");
  row.dataset.kind = r.type;
  row.style.setProperty("--delay", `${120 + index * 90}ms`);
  const frame = el("span", "chest-icon");
  if (body.badge) {
    frame.append(body.badge);
  }
  const text = el("span", "chest-body");
  text.append(el("span", "chest-name", body.name), el("span", "chest-line", body.line));
  row.append(frame, text);
  return row;
}
