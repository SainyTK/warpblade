import { heldDirection, own, refuseCore, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { petalGain, spendFocus } from "../shared/focus";
import { openWound } from "../shared/wounds";
import { type ChainState, chaining } from "./chain";
import { flashThrough, flashTo, foeAhead } from "./flashCut";
import { woundCap } from "./thunder";

const FLASH = { reach: 120, far: 180, power: 3.5 } as const;

export function pressFlash(): boolean {
  const free = chaining();
  if (!free && !spendFocus()) {
    refuseCore();
    return true;
  }
  own<ChainState>().chainLeft = 0;
  const dir = heldDirection() || hero.face;
  const reach = tech("sa_rn_flash") > 0 ? FLASH.far : FLASH.reach;
  const foe = foeAhead(dir, reach);
  const blow = { power: FLASH.power * (free ? 1 : petalGain()), breaks: 1, kind: "core", move: "flash" } as const;
  const hits = foe ? flashThrough(foe, blow) : flashTo(hero.x + dir * reach, hero.y, blow);
  if (tech("sa_rn_flash") > 1) {
    for (const hit of hits) {
      openWound(hit.foe, 1, woundCap());
    }
  }
  return start("flash", { face: dir });
}
