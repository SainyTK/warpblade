import { ascended, own } from "../../../combat";
import { hero } from "../../../game/state";
import type { BlowAnswer, FoeBlow } from "../../../types/moves";
import { anvil } from "../shared/anvil";
import { charging, lifting } from "../shared/charge";
import { type BloodState, reddened, roaring } from "./blood";
import { BLOOD_PLAN } from "./plan";
import { bloodRoar } from "./rites";

const SOAK = { gold: 0.7, red: 1 } as const;
const UNDYING_EVERY = 45;

function lastStand(blow: FoeBlow, share: number): BlowAnswer | undefined {
  if (blow.damage * share < hero.hp) {
    return undefined;
  }
  const state = own<BloodState>();
  if (reddened()) {
    return hero.hp > 2 ? { kind: "soak", share: (hero.hp - 1.5) / blow.damage } : { kind: "stop" };
  }
  if (ascended("br_bb_undying") && state.undyingIn <= 0) {
    state.undyingIn = UNDYING_EVERY;
    hero.hp = 1;
    bloodRoar();
    return { kind: "stop" };
  }
  return undefined;
}

export function meetBlood(blow: FoeBlow): BlowAnswer {
  const braced = (charging(BLOOD_PLAN) || lifting()) && !blow.red;
  const soaked = roaring() || braced;
  const share = soaked ? (blow.red ? SOAK.red : SOAK.gold) : 1;
  const saved = lastStand(blow, share);
  if (saved !== undefined) {
    return saved;
  }
  if (braced) {
    anvil(blow, BLOOD_PLAN);
  }
  return soaked ? { kind: "soak", share } : null;
}
