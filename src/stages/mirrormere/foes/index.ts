import type { EnemyKind } from "../../../game/enemies/kinds/kind";
import { dropling } from "./dropling";
import { glassbutterfly } from "./glassbutterfly";
import { glasstwin } from "./glasstwin";
import { heronshade } from "./heronshade";
import type { MirrormereFoe } from "./ids";
import { lakegiant } from "./lakegiant";
import { lotuswitch } from "./lotuswitch";
import { mirrorbearer } from "./mirrorbearer";
import { mirrorqueen } from "./mirrorqueen";
import { prismdragonfly } from "./prismdragonfly";
import { rippleblade } from "./rippleblade";
import { swanlancer } from "./swanlancer";
import { vainprince } from "./vainprince";

export const MIRRORMERE_KINDS = {
  dropling,
  glassbutterfly,
  rippleblade,
  heronshade,
  mirrorbearer,
  lotuswitch,
  swanlancer,
  vainprince,
  prismdragonfly,
  lakegiant,
  glasstwin,
  mirrorqueen,
} satisfies Record<MirrormereFoe, EnemyKind>;
