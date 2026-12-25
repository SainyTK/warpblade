import { hero } from "../../../game/state";
import type { BlowAnswer, FoeBlow } from "../../../types/moves";
import { fromFront, stoppable } from "./front";
import { blockFx } from "./guardFx";

/** the charge runs behind the shield: gold blows and shots from the front stop on it */
export function meetCharge(blow: FoeBlow): BlowAnswer | undefined {
  const run = hero.run;
  if (run?.def.button !== "evade" || !fromFront(blow) || !stoppable(blow)) {
    return undefined;
  }
  blockFx();
  return { kind: "stop" };
}
