import { boxFrom, strike, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { fired } from "../shared/fired";
import { muzzleAt } from "../shared/shot";
import { markFoe } from "./marks";

const BEHIND = [-44, -38, 0, 2] as const;
const POWER = 1.6;

export const crossMarks = (): number => (tech("ca_de_cross") > 0 ? 2 : 1);

export function crossBehind(): void {
  if (tech("ca_de_cross") < 2) {
    return;
  }
  muzzleAt(hero.x - hero.face * 22, hero.y - 20, -hero.face, 0, 30);
  const hits = strike(
    boxFrom(hero.x, hero.y, hero.face, BEHIND),
    fired({ power: POWER, breaks: 1, push: 120, around: true }),
    { kind: "heavy", move: "crossed" },
  );
  for (const { foe } of hits) {
    markFoe(foe, crossMarks());
  }
}
