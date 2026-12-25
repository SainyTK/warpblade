import { ENEMIES } from "../../constants/enemies";
import { STAGES } from "../../stages";
import { stageBest } from "../../store/stageRecords";
import { isStageOpen } from "../../store/unlocks";
import type { StageId } from "../../types/campaign";
import type { StageBest } from "../../types/records";
import { minutesSeconds } from "../../utils/runReport";
import { stageLockText } from "../../utils/stageLock";
import { el } from "../dom";
import { fitPixelImage } from "./fitPixelImage";
import { foePortrait } from "./foePortrait";
import { lockIcon } from "./lockIcon";
import { shakeNode } from "./shakeNode";
import { showStagePicture } from "./stagePicture";

const BOSS = { width: 230, height: 170, most: 2 } as const;

export interface StagePage {
  root: HTMLElement;
  deny: () => void;
}

function bestText(best: StageBest | null): string {
  if (!best) return "No run yet";
  const parts = [`Grade ${best.bestGrade ?? "E"}`];
  if (best.fastestClear !== null) parts.push(minutesSeconds(best.fastestClear));
  parts.push(`level ${best.highestLevel}`);
  return parts.join(", ");
}

function fact(label: string, value: string): HTMLElement {
  const row = el("div", "stage-fact");
  row.append(el("dt", "", label), el("dd", "", value));
  return row;
}

function stageArt(id: StageId): HTMLElement {
  const { boss } = STAGES[id];
  const art = el("div", "stage-art");
  const picture = el("img", "stage-picture");
  picture.alt = "";
  showStagePicture(picture, id);
  const foe = el("img", "stage-boss");
  foe.src = foePortrait(boss);
  foe.alt = ENEMIES[boss].name;
  fitPixelImage(foe, BOSS.width, BOSS.height, BOSS.most);
  art.append(picture, foe);
  return art;
}

export function stagePage(id: StageId): StagePage {
  const stage = STAGES[id];
  const root = el("div", "stage-page");
  const info = el("div", "stage-info");
  const facts = el("dl", "stage-facts-list");
  facts.append(fact("Boss", ENEMIES[stage.boss].name), fact("Mini boss", stage.mini.name));
  facts.append(fact("Best", bestText(stageBest(id))));
  const hyperBest = stageBest(id, true);
  if (hyperBest) facts.append(fact("Hyper best", bestText(hyperBest)));
  const twist = el("p", "stage-twist");
  twist.append(el("b", "", stage.twist.name), ` ${stage.twist.text}`);
  info.append(el("strong", "hero-name", stage.name), el("span", "hero-title", stage.mapBlurb), facts, twist);
  root.append(stageArt(id), info);
  const lock = el("span", "hero-lock");
  if (!isStageOpen(id)) {
    root.dataset.locked = "";
    lock.append(lockIcon(), stageLockText(id));
    info.append(lock);
  }
  return { root, deny: () => shakeNode(lock) };
}
