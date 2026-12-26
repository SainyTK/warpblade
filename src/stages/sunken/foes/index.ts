import type { EnemyKind } from "../../../game/enemies/kinds/kind";
import { anchorhulk } from "./anchorhulk";
import { bellshrimp } from "./bellshrimp";
import { choirjelly } from "./choirjelly";
import { drownedqueen } from "./drownedqueen";
import { eellancer } from "./eellancer";
import type { SunkenFoe } from "./ids";
import { inkmonk } from "./inkmonk";
import { lanternfry } from "./lanternfry";
import { pearlguard } from "./pearlguard";
import { reefcutter } from "./reefcutter";
import { spineroller } from "./spineroller";
import { tidesinger } from "./tidesinger";
import { tidewarden } from "./tidewarden";

export const SUNKEN_KINDS = {
  bellshrimp,
  lanternfry,
  reefcutter,
  choirjelly,
  pearlguard,
  inkmonk,
  spineroller,
  tidesinger,
  eellancer,
  anchorhulk,
  tidewarden,
  drownedqueen,
} satisfies Record<SunkenFoe, EnemyKind>;
