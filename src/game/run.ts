import { clearObjects, resetForm } from "../combat";
import { BASE_FORM } from "../utils/forms";
import { emptyStream } from "../utils/waves";
import { resetAdventure } from "./adventure";
import { clearBanners, showBanner } from "./banners";
import { clearChests } from "./chests";
import { bankCoins } from "./coins";
import { resetLedger } from "./damageLedger";
import { clearDecoys } from "./decoys";
import { resetHeavyShake } from "./heavyShake";
import { resetDanger } from "./lowHealth";
import { resetProgress } from "./progress";
import { clearWards } from "./shotWards";
import { freshHero, game, hero, progress } from "./state";
import { clearFields } from "./timeFields";
import { resetTraining } from "./training";

/** after a fall, a cleared stage or a restart from the menu: Kael starts over at level 1 from wave 1 */
export function resetRun(banner = "Rise again"): void {
  bankCoins();
  resetAdventure();
  resetTraining();
  resetProgress();
  resetLedger();
  resetHeavyShake();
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
    freeze: 0,
    slow: 0,
    shake: 0,
  });
  // every field starts fresh, so nothing from the last run carries over; the hero stays untouchable a moment
  Object.assign(hero, freshHero(progress.stats), { face: hero.face, inv: 1.5 });
  clearObjects();
  clearDecoys();
  resetForm(BASE_FORM);
  resetDanger();
  clearBanners();
  if (banner) showBanner(banner, 1.2, "note");
}
