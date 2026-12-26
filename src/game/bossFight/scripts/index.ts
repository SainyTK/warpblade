import { FAR_FIGHTS } from "../../../stages/farFights";
import type { BossScript } from "../../../types/bossFight";
import type { EnemyType } from "../../../types/enemy";
import { grandTomeguard, pagewyrm } from "./archive";
import { rotQueen, sporeheart } from "./blight";
import { abyssSovereign, voidReaver } from "./citadel";
import { rimeclaw, rimeOracle } from "./glacier";
import { bogHulk, mireKing } from "./marsh";
import { gloamShepherd, gravewarden } from "./moonlit";
import { oakheart } from "./prologue";
import { stormCaptain, tempestRoc } from "./skyway";
import { riftWarden } from "./veil";

const SCRIPTS: Partial<Record<EnemyType, BossScript>> = {
  oakheart,
  mire: mireKing,
  boghulk: bogHulk,
  cryomancer: rimeOracle,
  rimeclaw,
  skyguard: stormCaptain,
  tempestroc: tempestRoc,
  tomeguard: grandTomeguard,
  pagewyrm,
  husk: gravewarden,
  shepherd: gloamShepherd,
  warden: riftWarden,
  rotcrawler: rotQueen,
  sporeheart,
  stalker: voidReaver,
  sovereign: abyssSovereign,
};

const farScript = (type: EnemyType): BossScript | undefined =>
  FAR_FIGHTS.find((fights) => fights.mini.type === type)?.mini.script;

export const bossScript = (type: EnemyType): BossScript | undefined => SCRIPTS[type] ?? farScript(type);
