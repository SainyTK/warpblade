import { HIT_COUNT } from "../../constants/combat";
import { killsShown } from "../../game/multiKill";
import { hero } from "../../game/state";
import { byId } from "../dom";

/** The hit counter beside the stage: the hero's hits in a row, popping on every new hit and warmer at each tier. */
const box = byId("hitCount");
const number = byId("hitCountNumber");
const killBox = byId("killCount");
const killNumber = byId("killCountNumber");
let shown = 0;
let killsNow = 0;

function pop(node: HTMLElement): void {
  node.classList.remove("pop");
  void node.offsetWidth;
  node.classList.add("pop");
}

function updateKillCount(): void {
  const kills = killsShown();
  if (kills === killsNow) return;
  killsNow = kills;
  killBox.classList.toggle("show", kills > 0);
  if (!kills) return;
  killNumber.textContent = String(kills);
  pop(killBox);
}

export function updateHitCounter(): void {
  updateKillCount();
  const count = hero.hitCount >= HIT_COUNT.from ? hero.hitCount : 0;
  if (count === shown) return;
  const grew = count > shown;
  shown = count;
  box.classList.toggle("show", count > 0);
  if (!count) return;
  number.textContent = String(count);
  box.dataset.tier = String(HIT_COUNT.tiers.filter((t) => count >= t).length);
  if (!grew) return;
  pop(box);
}
