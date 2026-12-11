import { drillFighter, usesDrill } from "../../drill";
import { hero } from "../state";

const drillDashing = (): boolean => usesDrill() && (drillFighter()?.dashTime ?? 0) > 0;

export const heroEvading = (): boolean =>
  hero.state === "dash" || drillDashing() || (!hero.ground && hero.state !== "hurt" && hero.state !== "dead");
