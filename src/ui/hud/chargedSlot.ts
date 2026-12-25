import { SLOT_KEYS } from "../../constants/hud";
import { CHARGE_KIND } from "../../constants/skillLabels";
import { canPayTier, rechargeLeft } from "../../drill";
import { character, hero } from "../../game/state";
import type { Session } from "../../types/drill";
import { changeGate } from "../changeGate";
import { byId } from "../dom";
import { createSlot } from "./slot";

const slot = createSlot(byId("ultSlot"));
const pips = byId("ultPips");
slot.key(SLOT_KEYS.charged);
const pipsChanged = changeGate();
let denials = 0;

export function updateChargedSlot({ profile, fighter }: Session): void {
  const { chargeRecharge, chargeHeldFor } = fighter;
  slot.face(character.sourceIcons.ultimate, CHARGE_KIND);
  slot.recharge(rechargeLeft(chargeRecharge), chargeRecharge.remaining);
  const payable = chargeRecharge.remaining > 0 ? 0 : profile.tiers.filter(canPayTier).length;
  const reached =
    chargeHeldFor === null ? 0 : profile.tiers.filter(({ threshold }) => chargeHeldFor >= threshold).length;
  slot.mark("poor", chargeRecharge.remaining <= 0 && payable === 0);
  slot.mark("charging", chargeHeldFor !== null && reached > 0);
  if (hero.denied.ult > denials) slot.jolt();
  denials = hero.denied.ult;
  if (!pipsChanged(profile.tiers.length, payable, reached)) return;
  pips.replaceChildren(
    ...profile.tiers.map((_, i) => {
      const pip = document.createElement("i");
      pip.classList.toggle("on", i < payable);
      pip.classList.toggle("lit", i < reached);
      return pip;
    }),
  );
}
