import type { EnemyKind } from "../../../game/enemies/kinds/kind";
import { cometknight } from "./cometknight";
import { cometwisp } from "./cometwisp";
import { crystalcrab } from "./crystalcrab";
import { gravitymonk } from "./gravitymonk";
import type { CraterFoe } from "./ids";
import { meteorgolem } from "./meteorgolem";
import { meteormite } from "./meteormite";
import { moonhopper } from "./moonhopper";
import { nebulasquid } from "./nebulasquid";
import { orbitsentinel } from "./orbitsentinel";
import { starblob } from "./starblob";
import { stareater } from "./stareater";
import { starreader } from "./starreader";

export const CRATER_KINDS = {
  starblob,
  meteormite,
  crystalcrab,
  cometwisp,
  gravitymonk,
  moonhopper,
  nebulasquid,
  starreader,
  orbitsentinel,
  meteorgolem,
  cometknight,
  stareater,
} satisfies Record<CraterFoe, EnemyKind>;
