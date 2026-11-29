import { HERO_START_X } from "../constants/hero";
import { GROUND } from "../constants/stage";
import { resetDrill } from "../drill";
import { emptyStream } from "../utils/waves";
import { resetAdventure } from "./adventure";
import { clearBanners, showBanner } from "./banners";
import { clearChests } from "./build/chests";
import { bankCoins } from "./coins";
import { resetLedger } from "./damageLedger";
import { resetHeavyShake } from "./heavyShake";
import { resetAbilityBar } from "./hero/abilityBar";
import { resetGuard } from "./hero/heroGuard";
import { kit } from "./hero/kits";
import { clearTakeoff } from "./hero/takeoff";
import { resetWarp } from "./hero/warp";
import { resetWound } from "./hero/wound";
import { resetDanger } from "./lowHealth";
import { resetProgress } from "./progress";
import { resetResonance } from "./resonance";
import { clearWards } from "./shotWards";
import { forgetSkills } from "./skills/runtime";
import { freshHero, game, hero, ponytail, progress, scarf } from "./state";
import { clearFields } from "./timeFields";
import { resetTraining } from "./training";

/** after a fall, a cleared stage or a restart from the menu: Kael starts over at level 1 from wave 1 */
export function resetRun(banner = "Rise again"): void {
  bankCoins();
  resetAdventure();
  resetTraining();
  resetDrill();
  resetProgress();
  resetLedger();
  resetHeavyShake();
  resetResonance();
  forgetSkills();
  clearChests();
  clearWards();
  clearFields();
  Object.assign(game, {
    mode: "play",
    enemies: [],
    wave: 0,
    kills: 0,
    clock: 0,
    cleared: 0,
    clearedAt: 0,
    lull: "toNext",
    waveTimer: 1.5,
    stream: emptyStream(),
    pickups: [],
    coinDrops: [],
    xpOrbs: [],
    shards: [],
    finale: "none",
    numbers: [],
    blazes: [],
    fx: [],
    ghosts: [],
    freeze: 0,
    slow: 0,
    shake: 0,
  });
  // the scarf and ponytail move with Kael back to the start, so they do not trail across the stage
  scarf.shift(HERO_START_X - hero.x, GROUND - hero.y);
  ponytail.shift(HERO_START_X - hero.x, GROUND - hero.y);
  // every field starts fresh, so nothing from the last run carries over; the hero stays untouchable a moment
  Object.assign(hero, freshHero(progress.stats), { face: hero.face, inv: 1.5 });
  kit().reset();
  resetGuard();
  resetWarp();
  resetAbilityBar();
  clearTakeoff();
  resetWound();
  resetDanger();
  clearBanners();
  if (banner) showBanner(banner, 1.2, "note");
}
