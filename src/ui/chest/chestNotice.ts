import "./chestNotice.css";
import { game, progress } from "../../game/state";
import { chestNoticeUp } from "../../utils/chests";
import { byId, el } from "../dom";
import { chestReward } from "./chestReward";

const notice = byId("chestNotice");
let shownAt: number | null = null;

export function updateChestNotice(): void {
  const chest = progress.build.chest;
  if (!chestNoticeUp(chest, game.clock)) {
    if (shownAt === null) return;
    shownAt = null;
    notice.classList.remove("show");
    return;
  }
  if (chest.at === shownAt) return;
  shownAt = chest.at;
  const evolved = chest.rewards.some((r) => r.type === "evolve");
  const title = evolved ? "Evolution" : chest.rewards.length > 1 ? `Chest: ${chest.rewards.length} upgrades` : "Chest";
  const list = el("ul", "chest-rewards");
  list.append(...chest.rewards.map(chestReward));
  notice.replaceChildren(el("h2", "chest-title", title), list);
  notice.classList.add("show");
}
