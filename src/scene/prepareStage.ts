import { loadFoeArt } from "../foeArt";
import { STAGES } from "../stages";
import type { StageId } from "../types/campaign";
import { stageFoes } from "../utils/stageFoes";
import { SCENES } from "./eras";
import { loadPainted } from "./paintedLayers";

export async function prepareStage(id: StageId): Promise<void> {
  const stage = STAGES[id];
  const { painted } = SCENES[stage.era];
  await Promise.all([loadFoeArt(stageFoes(stage)), painted ? loadPainted(painted) : undefined]);
}
