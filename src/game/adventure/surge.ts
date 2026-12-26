import { giveBurst } from "../../combat";
import { SURGE } from "../../constants/crystalSurge";
import { CRYSTAL } from "../../constants/defense";
import { PAL } from "../../constants/palette";
import { GROUND } from "../../constants/stage";
import { sfx } from "../../services/audio";
import { hasTrait } from "../../store/bonds";
import { runRates } from "../../store/meta";
import { showBanner } from "../banners";
import { createFloorRing } from "../effects/floorRing";
import { createSurgeWave } from "../effects/surgeWave";
import { peek, take } from "../input";
import { game, hero, lights } from "../state";
import { shake } from "../world";
import { mendCrystal } from "./crystal";
import { type Defense, defense, surgeReady } from "./defense";

const CENTER_Y = GROUND - CRYSTAL.floatY - CRYSTAL.height / 2;

export function chargeCrystal(run: Defense, share: number): void {
  if (run.end || surgeReady(run) || hasTrait("silentCrystal")) return;
  run.crystal.charge = Math.min(1, run.crystal.charge + share * runRates().surge);
  if (!surgeReady(run)) return;
  showBanner("Crystal Surge ready", SURGE.bannerSeconds, "build");
  lights.add(run.crystal.x, CENTER_Y, 90, PAL.crystal[4], 0.9, 0.7);
  sfx.chime(2);
}

export function chargeCrystalBy(share: number): void {
  if (defense) chargeCrystal(defense, share);
}

function releaseSurge(run: Defense): void {
  run.crystal.charge = 0;
  mendCrystal(run, SURGE.mendShare);
  giveBurst(SURGE.burst);
  const { x } = run.crystal;
  game.fx.push(createSurgeWave(x), createFloorRing(x, GROUND, SURGE.front.reach, PAL.crystal, 0.8));
  lights.add(x, CENTER_Y, 90, PAL.crystal[4], 0.7, 0.35);
  shake(SURGE.shake.time, SURGE.shake.amp);
  sfx.ultimate(3);
  showBanner("Crystal Surge", SURGE.bannerSeconds, "threat");
}

export function claimSurge(): void {
  const run = defense;
  if (!run || run.end || !surgeReady(run) || !peek("down")) return;
  if (hero.state === "dead" || !hero.ground || hero.y < GROUND - 1) return;
  if (Math.abs(hero.x - run.crystal.x) > SURGE.reach) return;
  take("down");
  releaseSurge(run);
}
