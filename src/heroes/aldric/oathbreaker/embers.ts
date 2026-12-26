import { ascended, tech } from "../../../combat";
import { ignite } from "../../../game/enemies/burn";
import type { Enemy } from "../../../types/enemy";
import type { BlowAnswer, FoeBlow, Landed } from "../../../types/moves";
import { burstQuake } from "./quake";
import { gainWrath, takeSomeWrath, WRATH, wrathFor, wrathHeld } from "./wrath";

const FIRE = { seconds: 3, harder: 1.2 } as const;
const BOIL = { full: 99, haste: 1.25 } as const;
const ANVIL = { share: 0.25, least: 1 } as const;
const SKIN = { share: 0.7, wrath: 0.5 } as const;

export function setAlight(hit: Landed): void {
  if (hit.move === "cut4" && !hit.killed && tech("al_ob_fire") > 0) {
    ignite(hit.foe, FIRE.seconds);
  }
}

export const fireShare = (foe: Enemy): number => (foe.burn > 0 && tech("al_ob_fire") > 1 ? FIRE.harder : 1);

export const boilHaste = (): number => (tech("al_ob_boil") > 0 && wrathHeld() >= BOIL.full ? BOIL.haste : 1);

export function dropAnvil(): void {
  const rank = tech("al_ob_anvil");
  const wrath = wrathHeld() * ANVIL.share;
  if (rank === 0 || wrath < ANVIL.least) {
    return;
  }
  if (rank === 1) {
    takeSomeWrath(wrath);
  }
  burstQuake(wrath);
}

export function ironSkin(blow: FoeBlow): BlowAnswer {
  if (!ascended("al_skin") || blow.red || wrathHeld() < WRATH.mark) {
    return null;
  }
  gainWrath(wrathFor(blow) * SKIN.wrath);
  return { kind: "soak", share: SKIN.share };
}
