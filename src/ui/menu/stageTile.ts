import { STAGES } from "../../stages";
import { stageBest } from "../../store/stageRecords";
import { isStageOpen } from "../../store/unlocks";
import type { StageId } from "../../types/campaign";
import { el } from "../dom";
import { lockIcon } from "./lockIcon";
import { stageAccent } from "./stageAccent";
import { showStagePicture } from "./stagePicture";

export function stageTile(id: StageId, pick: () => void): HTMLButtonElement {
  const stage = STAGES[id];
  const tile = el("button", "stage-tile");
  tile.type = "button";
  tile.tabIndex = -1;
  tile.style.setProperty("--accent", stageAccent(id));
  tile.setAttribute("aria-label", stage.name);
  const img = el("img", "stage-tile-picture");
  img.alt = "";
  showStagePicture(img, id);
  tile.append(img);
  const grade = stageBest(id)?.bestGrade;
  if (!isStageOpen(id)) {
    tile.dataset.locked = "";
    tile.append(lockIcon());
  } else if (grade && (stageBest(id)?.clears ?? 0) > 0) tile.append(el("span", "stage-tile-grade", grade));
  tile.addEventListener("click", pick);
  return tile;
}
