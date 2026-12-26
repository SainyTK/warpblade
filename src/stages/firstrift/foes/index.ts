import type { EnemyKind } from "../../../game/enemies/kinds/kind";
import { bannerbearer } from "./bannerbearer";
import { crystaldrake } from "./crystaldrake";
import { crystalwidow } from "./crystalwidow";
import { fallenknight } from "./fallenknight";
import { firstknight } from "./firstknight";
import type { FirstriftFoe } from "./ids";
import { oathgolem } from "./oathgolem";
import { oathlessshade } from "./oathlessshade";
import { oathshard } from "./oathshard";
import { riftraven } from "./riftraven";
import { swordwisp } from "./swordwisp";
import { warparcher } from "./warparcher";
import { warpdancer } from "./warpdancer";

export const FIRSTRIFT_KINDS = {
  oathshard,
  swordwisp,
  fallenknight,
  riftraven,
  warparcher,
  crystalwidow,
  bannerbearer,
  warpdancer,
  crystaldrake,
  oathgolem,
  oathlessshade,
  firstknight,
} satisfies Record<FirstriftFoe, EnemyKind>;
