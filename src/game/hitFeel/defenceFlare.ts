import { DEFENCE_FLARE } from "../../constants/hitFeel";
import type { CueWord } from "../../types/game";
import { heroSlot } from "../coopHooks";
import { game } from "../state";

type DefenceWord = Extract<CueWord, "perfect" | "parry">;

interface Flare {
  word: DefenceWord;
  at: number;
}

export interface DefenceFlare {
  word: DefenceWord;
  left: number;
}

const flares = new Map<number, Flare>();

const isDefence = (word: CueWord): word is DefenceWord => word === "perfect" || word === "parry";

export function flareDefence(word: CueWord): void {
  if (isDefence(word)) flares.set(heroSlot(), { word, at: game.clock });
}

export function defenceFlare(): DefenceFlare | null {
  const flare = flares.get(heroSlot());
  if (!flare) return null;
  const left = 1 - (game.clock - flare.at) / DEFENCE_FLARE.life;
  return left > 0 && left <= 1 ? { word: flare.word, left } : null;
}
