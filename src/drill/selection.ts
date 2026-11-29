import { isAdventure } from "../game/adventure";
import { heroJob } from "../game/hero/job";
import { character } from "../game/state";
import { isTraining } from "../game/training";
import { heroModule } from "../heroes/registry";
import { roomView } from "../store/coop";
import type { DrillProfile } from "../types/drill";

export function heroDrill(): DrillProfile | undefined {
  const profile = heroModule(character.id).drill;
  const job = heroJob();
  return job === null ? profile : profile?.jobs?.[job];
}

const roomPlaying = (): boolean => roomView().phase === "playing";

export const drillProfile = (): DrillProfile | undefined =>
  isAdventure() || isTraining() || roomPlaying() ? heroDrill() : undefined;

export const usesDrill = (): boolean => drillProfile() !== undefined;
