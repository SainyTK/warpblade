import { ascended, tech } from "../../../combat";
import { swordsIn } from "../shared/swords";

const SWORDS = 8;
const MYRIAD = 12;
const HOST = 2;

export const immortalCap = (): number =>
  (ascended("yu_myriad") ? MYRIAD : SWORDS) + (tech("yu_im_host") > 0 ? HOST : 0) + (tech("yu_fifth") > 0 ? 1 : 0);

export const immortalHeld = (): number => swordsIn(immortalCap());
