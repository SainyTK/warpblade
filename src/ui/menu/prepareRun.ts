import { character } from "../../game/state";
import { prepareStage } from "../../scene/prepareStage";
import { startForm } from "../../store/mastery";
import type { StageId } from "../../types/campaign";
import { loadHeroForm } from "../gameCanvas";

export async function prepareRun(stage: StageId): Promise<void> {
  await Promise.all([prepareStage(stage), loadHeroForm(startForm(character.id))]);
}
