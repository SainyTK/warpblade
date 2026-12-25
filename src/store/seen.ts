import { isPlaytestSession } from "../services/playtestStart";
import { savedSeen, saveSeen } from "./meta";

export const hasSeen = (id: string): boolean => isPlaytestSession() || savedSeen().includes(id);

export function noteSeen(id: string): void {
  if (isPlaytestSession()) {
    return;
  }
  saveSeen([id]);
}
