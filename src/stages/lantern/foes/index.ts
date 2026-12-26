import type { EnemyKind } from "../../../game/enemies/kinds/kind";
import { bellydrummer } from "./bellydrummer";
import { chochin } from "./chochin";
import { drumoni } from "./drumoni";
import { foxdancer } from "./foxdancer";
import type { LanternFoe } from "./ids";
import { kasaimp } from "./kasaimp";
import { koistreamer } from "./koistreamer";
import { lionparade } from "./lionparade";
import { maskvendor } from "./maskvendor";
import { ninetail } from "./ninetail";
import { paperling } from "./paperling";
import { stiltreveler } from "./stiltreveler";
import { wickmoth } from "./wickmoth";

export const LANTERN_KINDS = {
  paperling,
  wickmoth,
  kasaimp,
  chochin,
  bellydrummer,
  foxdancer,
  maskvendor,
  stiltreveler,
  koistreamer,
  lionparade,
  drumoni,
  ninetail,
} satisfies Record<LanternFoe, EnemyKind>;
