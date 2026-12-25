import { hero } from "../game/state";

/** nothing can touch the hero now: sheltered after a blow, or in a move's safe moments */
export function heroSheltered(): boolean {
  const run = hero.run;
  const span = run?.def.safe;
  return hero.inv > 0 || (run !== null && span !== undefined && run.t >= span[0] && run.t <= span[1]);
}
