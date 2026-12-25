import type { RunReport } from "../../types/run";
import { bySourceDamage, shortNumber } from "../../utils/runReport";
import { el } from "../dom";
import { iconUrl } from "../skills/icons/iconImage";
import { sourceIcon, sourceName } from "./sourceLabel";

const SHOWN = 6;

function shareText(share: number): string {
  const percent = Math.round(share * 100);
  return percent > 0 ? `${percent}%` : "<1%";
}

export function sourceList(report: RunReport): HTMLElement {
  const sources = bySourceDamage(report.sources).filter(({ damage }) => damage > 0);
  const total = sources.reduce((sum, { damage }) => sum + damage, 0);
  const most = sources[0]?.damage ?? 0;
  const list = el("ol", "sources");
  list.append(
    ...sources.slice(0, SHOWN).map((source) => {
      const row = el("li", "source");
      row.toggleAttribute("data-evolved", !!source.evolved);
      row.style.setProperty("--share", String(source.damage / most));
      const icon = el("img", "source-icon");
      icon.alt = "";
      icon.src = iconUrl(sourceIcon(source, report));
      row.append(
        icon,
        el("span", "source-name", sourceName(source, report)),
        el("b", "source-damage", shortNumber(source.damage)),
        el("span", "source-share", shareText(source.damage / total)),
        el("i", "source-bar"),
      );
      return row;
    }),
  );
  return list;
}
