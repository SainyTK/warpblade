import { hero } from "../game/state";
import { kit } from "./form";

export function heroSheltered(): boolean {
  const run = hero.run;
  const span = run?.def.safe;
  return hero.inv > 0 || (run !== null && span !== undefined && run.t >= span[0] && run.t <= span[1]);
}

export const heroHidden = (): boolean => kit().hidden?.() ?? false;
