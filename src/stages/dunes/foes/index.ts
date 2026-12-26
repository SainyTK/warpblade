import type { EnemyKind } from "../../../game/enemies/kinds/kind";
import { cactusidol } from "./cactusidol";
import { dunejackal } from "./dunejackal";
import { dunetyrant } from "./dunetyrant";
import { glassvulture } from "./glassvulture";
import type { DunesFoe } from "./ids";
import { mirageserpent } from "./mirageserpent";
import { sandgnat } from "./sandgnat";
import { sandshade } from "./sandshade";
import { scarabling } from "./scarabling";
import { scarabvizier } from "./scarabvizier";
import { sphinxgolem } from "./sphinxgolem";
import { stinglancer } from "./stinglancer";
import { sunpriest } from "./sunpriest";

export const DUNES_KINDS = {
  scarabling,
  sandgnat,
  dunejackal,
  glassvulture,
  sandshade,
  cactusidol,
  sunpriest,
  stinglancer,
  mirageserpent,
  sphinxgolem,
  scarabvizier,
  dunetyrant,
} satisfies Record<DunesFoe, EnemyKind>;
