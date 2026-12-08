import { BOONS } from "../../constants/boons";
import { MASTERY, SKILL_RANKS } from "../../constants/growth";
import { character, progress } from "../../game/state";
import { ARTS } from "../../stages/arts";
import type { ChestReward } from "../../types/build";
import { artLevelText } from "../../utils/artText";
import { previousRankLevel, rankLines, skillOf, skillRank } from "../../utils/skills";
import { el } from "../dom";
import { iconUrl, skillIcon } from "../skills/icons/iconImage";

/** the icon, name and what changed for one reward */
function rewardFace(r: ChestReward): { kind: string; icon: string; name: string; line: string } {
  if (r.type === "evolve") {
    const def = skillOf(character, r.id);
    return {
      kind: "evolve",
      icon: skillIcon(r.id, true),
      name: def?.evolution.name ?? r.id,
      line: `${def?.name ?? r.id} evolved. ${def?.evolution.text ?? ""}`,
    };
  }
  if (r.type === "skill") {
    const def = skillOf(character, r.id);
    return {
      kind: "skill",
      icon: skillIcon(r.id, false),
      name: def?.name ?? r.id,
      line: `Rank ${skillRank(r.level)} of ${SKILL_RANKS}. ${def ? rankLines(def, previousRankLevel(r.level), r.level).join(" ") : ""}`,
    };
  }
  if (r.type === "mastery") {
    const def = skillOf(character, r.id);
    const evolved = progress.build.evolved.includes(r.id);
    return {
      kind: "skill",
      icon: skillIcon(r.id, evolved),
      name: (evolved ? def?.evolution.name : def?.name) ?? r.id,
      line: `Mastery ${r.level} of ${MASTERY.levels}.`,
    };
  }
  if (r.type === "art") {
    const art = ARTS[r.id];
    return {
      kind: "art",
      icon: `art_${r.id}`,
      name: art.name,
      line: `Level ${r.level} of ${art.levels.length}. ${artLevelText(art, r.level)}`,
    };
  }
  const wind = BOONS[0];
  return { kind: "heal", icon: wind.id, name: "Full heal", line: "Nothing left to raise: HP and MP filled." };
}

/** one reward of a chest, as a row with its icon */
export function chestReward(r: ChestReward, index: number): HTMLElement {
  const face = rewardFace(r);
  const row = el("li", "chest-reward");
  row.dataset.kind = face.kind;
  row.style.setProperty("--delay", `${120 + index * 90}ms`);
  const frame = el("span", "chest-icon");
  const img = el("img", "");
  img.alt = "";
  img.width = 16;
  img.height = 16;
  img.src = iconUrl(face.icon);
  frame.append(img);
  const body = el("span", "chest-body");
  body.append(el("span", "chest-name", face.name), el("span", "chest-line", face.line));
  row.append(frame, body);
  return row;
}
