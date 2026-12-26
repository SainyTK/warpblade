import type { EnemyKind } from "../../../game/enemies/kinds/kind";
import { cometknight } from "./cometknight";
import { cometwisp } from "./cometwisp";
import { crystalcrab } from "./crystalcrab";
import { withShelter } from "./effects/orbitField";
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
  starblob: withShelter(starblob),
  meteormite: withShelter(meteormite),
  crystalcrab: withShelter(crystalcrab),
  cometwisp: withShelter(cometwisp),
  gravitymonk: withShelter(gravitymonk),
  moonhopper: withShelter(moonhopper),
  nebulasquid: withShelter(nebulasquid),
  starreader: withShelter(starreader),
  orbitsentinel,
  meteorgolem: withShelter(meteorgolem),
  cometknight,
  stareater,
} satisfies Record<CraterFoe, EnemyKind>;
