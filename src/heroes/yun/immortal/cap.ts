import { ascended, tech } from "../../../combat";
import { swordsIn } from "../shared/swords";

const SWORDS = 8;
const MYRIAD = 12;
const GREAT = 1;
const HOST = 2;

function ownSwords(): number {
  if (ascended("yu_great")) {
    return GREAT;
  }
  return ascended("yu_myriad") ? MYRIAD : SWORDS;
}

export const immortalCap = (): number =>
  ownSwords() + (tech("yu_im_host") > 0 ? HOST : 0) + (tech("yu_fifth") > 0 ? 1 : 0);

export const immortalHeld = (): number => swordsIn(immortalCap());
