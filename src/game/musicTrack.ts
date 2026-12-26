import { STAGE_MUSIC } from "../constants/audio";
import { FAR_STAGE_ORDER } from "../constants/stageGraph";
import type { MusicTrack } from "../types/audio";
import { currentStage, stageBoss } from "./adventure";
import { game, hero } from "./state";

export function musicTrack(onTitle: boolean): MusicTrack | null {
  if (onTitle) return "map";
  if (hero.state === "dead") return null;
  const boss = stageBoss();
  const stage = currentStage()?.id ?? "prologue";
  const fights = (boss && boss.hp > 0) || game.enemies.some((e) => e.rank === "boss" && e.hp > 0);
  if (fights) return FAR_STAGE_ORDER.includes(stage) ? "lord" : "boss";
  return STAGE_MUSIC[stage];
}
