import { RANKS } from "../../constants/duel";
import { hero } from "../../game/state";
import { changeGate } from "../changeGate";
import { byId } from "../dom";
import { replay } from "../replay";

const box = byId("rank");
const letter = byId("rankLetter");
const fill = byId("rankFill");
const changed = changeGate();
let shownStep = 0;

export function updateRank(): void {
  const level = hero.rank.level;
  const step = Math.floor(level);
  const part = Math.round((level - step) * 40) / 40;
  if (!changed(step, part)) {
    return;
  }
  letter.textContent = RANKS[step];
  box.dataset.rank = String(step);
  box.setAttribute("aria-valuenow", String(step));
  box.setAttribute("aria-valuetext", `Rank ${RANKS[step]}`);
  fill.style.width = `${part * 100}%`;
  if (step > shownStep) {
    replay(box, "up");
  }
  shownStep = step;
}
