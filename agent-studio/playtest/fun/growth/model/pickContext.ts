import type { Build, Game, HeroDef, Random, SkillRole } from "../types/game";
import type { Crowd } from "../types/model";

export interface PickContext {
  game: Game;
  hero: HeroDef;
  level: number;
  build: Build;
  crowd: Crowd;
  random: Random;
  roles: readonly SkillRole[];
}
