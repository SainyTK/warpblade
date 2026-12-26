import { clearObjects, resetBondShield } from "../combat";
import { resetAdventure } from "./adventure";
import { clearBanners } from "./banners";
import { clearChests } from "./chests";
import { clearDecoys } from "./decoys";
import { clearDevices } from "./devices";
import { resetHeavyShake } from "./heavyShake";
import { resetDanger } from "./lowHealth";
import { clearWards } from "./shotWards";
import { game, hero } from "./state";
import { clearFields } from "./timeFields";

const SAFE = 1.5;

export function clearField(): void {
  resetAdventure();
  resetHeavyShake();
  clearChests();
  clearWards();
  clearFields();
  clearObjects();
  clearDecoys();
  clearDevices();
  resetDanger();
  resetBondShield();
  clearBanners();
  Object.assign(game, {
    enemies: [],
    pickups: [],
    coinDrops: [],
    xpOrbs: [],
    shards: [],
    numbers: [],
    blazes: [],
    fx: [],
    freeze: 0,
    slow: 0,
    shake: 0,
  });
  Object.assign(hero, { run: null, state: "idle", st: 0, inv: SAFE, vx: 0, vy: 0, chain: 0, link: 0 });
}
