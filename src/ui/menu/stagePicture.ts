import { PLATE_FW } from "../../constants/depth";
import { FH, FW, H, W } from "../../constants/stage";
import { SCENES } from "../../scene/eras";
import { loadPainted } from "../../scene/paintedLayers";
import { buildWorld } from "../../scene/world";
import { STAGES } from "../../stages";
import type { StageId } from "../../types/campaign";
import { cb, cg, cr } from "../../utils/color";

const LOOK_SHARE = 0.5;
const drawn = new Map<StageId, Promise<string>>();
let last: Promise<unknown> = Promise.resolve();

const breath = (): Promise<void> => new Promise((done) => setTimeout(done, 0));

async function plateOf(id: StageId): Promise<Uint32Array> {
  const def = SCENES[STAGES[id].era];
  if (def.painted) {
    await loadPainted(def.painted);
  }
  const steps = buildWorld(def, LOOK_SHARE, false);
  let step = steps.next();
  while (!step.done) {
    await breath();
    step = steps.next();
  }
  return step.value.plate;
}

async function draw(id: StageId): Promise<string> {
  const plate = await plateOf(id);
  const full = document.createElement("canvas");
  full.width = FW;
  full.height = FH;
  const small = document.createElement("canvas");
  small.width = W;
  small.height = H;
  const fullCtx = full.getContext("2d");
  const smallCtx = small.getContext("2d");
  if (!fullCtx || !smallCtx) return "";
  const image = fullCtx.createImageData(FW, FH);
  for (let y = 0; y < FH; y++) {
    for (let x = 0; x < FW; x++) {
      const c = plate[y * PLATE_FW + x];
      image.data.set([cr(c), cg(c), cb(c), 255], (y * FW + x) * 4);
    }
  }
  fullCtx.putImageData(image, 0, 0);
  smallCtx.drawImage(full, 0, 0, W, H);
  return small.toDataURL();
}

function stagePicture(id: StageId): Promise<string> {
  const hit = drawn.get(id);
  if (hit) return hit;
  const picture = last.then(breath).then(() => draw(id));
  last = picture;
  drawn.set(id, picture);
  return picture;
}

export function showStagePicture(img: HTMLImageElement, id: StageId): void {
  stagePicture(id)
    .then((url) => {
      img.src = url;
    })
    .catch((error: unknown) => console.warn("A stage picture could not be drawn", error));
}
