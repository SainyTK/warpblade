import { progress } from "../../game/state";
import { changeGate } from "../changeGate";
import { byId } from "../dom";
import { buildKey, heldSkillSlots } from "../skills/buildSlots";

const strip = byId("buildStrip");
const changed = changeGate();

export function updateHeldStrip(): void {
  if (!changed(buildKey(progress.build))) return;
  const held = heldSkillSlots(progress.build);
  strip.replaceChildren(...held);
  strip.hidden = !held.length;
}
