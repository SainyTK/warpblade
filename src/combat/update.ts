import { FALLEN_SECONDS, HURT_SECONDS } from "../constants/walk";
import { PACE } from "../constants/stage";
import { heroLiesFallen } from "../game/adventure";
import { hero } from "../game/state";
import { tickEvades } from "./evade";
import { kit } from "./form";
import { tickMeters } from "./meters";
import { stepObjects } from "./objects";
import { readPresses } from "./presses";
import { tickRank } from "./rank";
import { stepRun } from "./run";
import { tickString } from "./strings";
import { readJump, walk } from "./walk";

/** one step of the hero in play. The world runs at PACE of real time; heroes answer in real time */
export function updateHero(worldDt: number): void {
  const dt = worldDt / PACE;
  hero.st += dt;
  hero.inv = Math.max(0, hero.inv - dt);
  if (hero.state === "dead") {
    walk(dt);
    stepObjects(dt);
    heroLiesFallen(FALLEN_SECONDS);
    return;
  }
  if (hero.state === "hurt" && hero.st >= HURT_SECONDS) {
    Object.assign(hero, { state: hero.ground ? "idle" : "air", st: 0 });
  }
  tickMeters(dt);
  tickEvades(dt);
  tickRank(dt);
  tickString(dt);
  kit().tick?.(dt);
  readJump();
  readPresses();
  stepRun(dt);
  walk(dt);
  stepObjects(dt);
}
