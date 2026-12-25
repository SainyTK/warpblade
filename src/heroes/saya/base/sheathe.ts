import { tech } from "../../../combat";
import { burstWounds, type WoundBurst } from "../shared/burstWounds";
import { makeReady } from "../shared/focus";
import { moonBurst, sheatheClick } from "./cut";

export const QUICKDRAW_BURST: WoundBurst = { power: 1.8, breaks: 1, move: "sheathe", picture: moonBurst };

/** the blade clicks home and every open wound bursts; Clean Click readies the next draw */
export function sheatheWounds(): void {
  sheatheClick();
  const burst = burstWounds(QUICKDRAW_BURST);
  if (burst > 0 && tech("sa_sheathe") > 1) {
    makeReady();
  }
}
