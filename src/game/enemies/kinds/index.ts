import { STAGE_KINDS } from "../../../stages/foeKinds";
import type { EnemyType } from "../../../types/enemy";
import { boghulk } from "./boghulk";
import { eye } from "./eye";
import { goldimp } from "./goldimp";
import { golem } from "./golem";
import type { EnemyKind } from "./kind";
import { maw } from "./maw";
import { mire } from "./mire";
import { moth } from "./moth";
import { husk, warden, wisp } from "./night";
import { oakheart } from "./oakheart";
import { riftgate } from "./riftgate";
import { shepherd } from "./shepherd";
import { sovereign } from "./sovereign";
import { sprite } from "./sprite";
import { stalker } from "./stalker";
import { stormkite } from "./stormkite";
import { thornback } from "./thornback";
import { unblinking } from "./unblinking";

/** every kind of foe by type; only read inside functions, since kind files import the enemy helpers that import this */
export const KINDS: Record<EnemyType, EnemyKind> = {
  wisp,
  husk,
  shepherd,
  warden,
  thornback,
  moth,
  oakheart,
  mire,
  stormkite,
  boghulk,
  goldimp,
  golem,
  sprite,
  stalker,
  eye,
  maw,
  sovereign,
  unblinking,
  riftgate,
  ...STAGE_KINDS,
};

export const kindOf = (type: EnemyType): EnemyKind => KINDS[type];
