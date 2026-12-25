import type { HeroModule } from "../../types/heroModule";
import { SHIELD_KNIGHT } from "./base/kit";
import { LIGHTWARDEN } from "./lightwarden/kit";
import { OATHBREAKER } from "./oathbreaker/kit";

export const ALDRIC_MODULE: HeroModule = {
  kits: { base: SHIELD_KNIGHT, lightwarden: LIGHTWARDEN, oathbreaker: OATHBREAKER },
};
