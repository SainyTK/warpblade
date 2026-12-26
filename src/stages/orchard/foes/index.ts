import type { EnemyKind } from "../../../game/enemies/kinds/kind";
import { bonegardener } from "./bonegardener";
import { bonereaper } from "./bonereaper";
import { charnelgiant } from "./charnelgiant";
import { coffinback } from "./coffinback";
import { graverider } from "./graverider";
import type { OrchardFoe } from "./ids";
import { marrowking } from "./marrowking";
import { marrowmage } from "./marrowmage";
import { ossuaryhound } from "./ossuaryhound";
import { rattlepup } from "./rattlepup";
import { ribcrow } from "./ribcrow";
import { skullbat } from "./skullbat";
import { titanhand } from "./titanhand";

export const ORCHARD_KINDS = {
  rattlepup,
  skullbat,
  bonereaper,
  ribcrow,
  coffinback,
  marrowmage,
  graverider,
  bonegardener,
  titanhand,
  charnelgiant,
  ossuaryhound,
  marrowking,
} satisfies Record<OrchardFoe, EnemyKind>;
