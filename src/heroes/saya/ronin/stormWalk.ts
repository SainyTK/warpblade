import { strike, tech } from "../../../combat";
import { hero } from "../../../game/state";

const CUT = { until: 0.18, half: 16, up: 38, power: 1.2 } as const;

const walking = (): boolean => hero.run?.id === "evade";

export const chainWaits = (): boolean => walking() && tech("sa_rn_walk") > 1;

export function walkCuts(): void {
  const { run } = hero;
  if (!run || !walking() || tech("sa_rn_walk") === 0 || run.t > CUT.until) {
    return;
  }
  const hits = strike(
    [hero.x - CUT.half, hero.y - CUT.up, hero.x + CUT.half, hero.y + 2],
    { power: CUT.power, push: 20, weight: "light" },
    { kind: "evade", move: "stormWalk", but: run.struck },
  );
  for (const { foe } of hits) {
    run.struck.add(foe);
  }
}
