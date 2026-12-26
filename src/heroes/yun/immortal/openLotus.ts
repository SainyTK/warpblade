import { start, tech } from "../../../combat";
import { sendOne } from "../shared/command";
import { immortalHeld } from "./cap";

const RANGE = 120;
const PIN = 0.8;

export function openLotus(): void {
  const held = immortalHeld();
  if (tech("yu_im_lotus") === 0 || held === 0) {
    return;
  }
  start("lotus");
  const cut = tech("yu_im_lotus") > 1 ? { pin: PIN } : {};
  for (let i = 0; i < held; i++) {
    const turn = (i / held) * Math.PI * 2;
    sendOne({ dx: Math.cos(turn), dy: Math.sin(turn), range: RANGE, ahead: 0, cut });
  }
}
