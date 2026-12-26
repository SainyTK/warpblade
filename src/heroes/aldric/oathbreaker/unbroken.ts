import { ascended } from "../../../combat";
import { hero, progress } from "../../../game/state";
import { vfx } from "../../../vfx";
import { spendAllWrath, WRATH, wrathHeld } from "./wrath";

const UNBROKEN_HP = 0.15;

export function standUnbroken(): void {
  if (hero.hp > 0 || !ascended("al_unbroken") || wrathHeld() < WRATH.mark) {
    return;
  }
  spendAllWrath();
  hero.hp = progress.stats.hp * UNBROKEN_HP;
  vfx({ kind: "impactFrame", life: 0.06 });
}
