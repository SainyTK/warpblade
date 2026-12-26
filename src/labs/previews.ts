import "../heroes";
import { PLATE_FW } from "../constants/depth";
import { FH, FW } from "../constants/stage";
import { STAGE_ORDER } from "../constants/stageGraph";
import { SCENES } from "../scene/eras";
import { loadPainted } from "../scene/paintedLayers";
import { buildWorld } from "../scene/world";
import { STAGES } from "../stages";
import type { StageId } from "../types/campaign";
import { byId, el } from "../ui/dom";
import { cb, cg, cr } from "../utils/color";

const LOOK_SHARE = 0.34;
const QUALITY = 0.86;

async function plateOf(id: StageId): Promise<Uint32Array> {
  const def = SCENES[STAGES[id].era];
  if (def.painted) {
    await loadPainted(def.painted);
  }
  const steps = buildWorld(def, LOOK_SHARE, false);
  let step = steps.next();
  while (!step.done) {
    step = steps.next();
  }
  return step.value.plate;
}

async function draw(id: StageId): Promise<string> {
  const plate = await plateOf(id);
  const canvas = document.createElement("canvas");
  canvas.width = FW;
  canvas.height = FH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return "";
  }
  const image = ctx.createImageData(FW, FH);
  for (let y = 0; y < FH; y++) {
    for (let x = 0; x < FW; x++) {
      const c = plate[y * PLATE_FW + x];
      image.data.set([cr(c), cg(c), cb(c), 255], (y * FW + x) * 4);
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL("image/webp", QUALITY);
}

const shelf = byId("shelf");
for (const id of STAGE_ORDER) {
  const link = el("a", "");
  const picture = el("img", "");
  link.dataset.stage = id;
  link.href = await draw(id);
  link.download = "preview.webp";
  picture.src = link.href;
  picture.alt = STAGES[id].name;
  link.append(picture, STAGES[id].name);
  shelf.append(link);
}
document.body.dataset.done = "";
