import type { EnemyKind } from "../../../game/enemies/kinds/kind";
import { curtainghost } from "./curtainghost";
import { harlequin } from "./harlequin";
import type { TheatreFoe } from "./ids";
import { jackbox } from "./jackbox";
import { maskedtenor } from "./maskedtenor";
import { paperbat } from "./paperbat";
import { phantomviolinist } from "./phantomviolinist";
import { stagebeast } from "./stagebeast";
import { stringling } from "./stringling";
import { stringmaster } from "./stringmaster";
import { strongman } from "./strongman";
import { tingrenadier } from "./tingrenadier";
import { trapezetwin } from "./trapezetwin";

export const THEATRE_KINDS = {
  stringling,
  paperbat,
  harlequin,
  curtainghost,
  tingrenadier,
  jackbox,
  phantomviolinist,
  strongman,
  trapezetwin,
  stagebeast,
  maskedtenor,
  stringmaster,
} satisfies Record<TheatreFoe, EnemyKind>;
