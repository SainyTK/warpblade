import type { EnemyKind } from "../../../game/enemies/kinds/kind";
import { beetlejugger } from "./beetlejugger";
import { combgrub } from "./combgrub";
import { dronebomber } from "./dronebomber";
import { hivemother } from "./hivemother";
import { honeyslinger } from "./honeyslinger";
import { hornetlancer } from "./hornetlancer";
import type { HiveFoe } from "./ids";
import { mantisduelist } from "./mantisduelist";
import { pollenpriest } from "./pollenpriest";
import { royalguard } from "./royalguard";
import { stingersoldier } from "./stingersoldier";
import { waxguard } from "./waxguard";
import { workerbee } from "./workerbee";

export const HIVE_KINDS = {
  combgrub,
  workerbee,
  stingersoldier,
  dronebomber,
  waxguard,
  honeyslinger,
  mantisduelist,
  pollenpriest,
  hornetlancer,
  beetlejugger,
  royalguard,
  hivemother,
} satisfies Record<HiveFoe, EnemyKind>;
