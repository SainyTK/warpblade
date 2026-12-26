import type { EnemyKind } from "../../../game/enemies/kinds/kind";
import { arcdynamo } from "./arcdynamo";
import { boilerguard } from "./boilerguard";
import { brassowl } from "./brassowl";
import { clockduelist } from "./clockduelist";
import { coglet } from "./coglet";
import { grandautomaton } from "./grandautomaton";
import { gyrosaw } from "./gyrosaw";
import type { MeridianFoe } from "./ids";
import { pendulumknight } from "./pendulumknight";
import { springjack } from "./springjack";
import { steamtitan } from "./steamtitan";
import { tickfly } from "./tickfly";
import { windupsoldier } from "./windupsoldier";

export const MERIDIAN_KINDS = {
  coglet,
  tickfly,
  windupsoldier,
  brassowl,
  springjack,
  boilerguard,
  arcdynamo,
  pendulumknight,
  gyrosaw,
  steamtitan,
  clockduelist,
  grandautomaton,
} satisfies Record<MeridianFoe, EnemyKind>;
