import { tech } from "../../../../combat";
import { game, hero } from "../../../../game/state";
import type { BlowAnswer, FoeBlow } from "../../../../types/moves";

const STAND = { reach: 62, crowd: 2, share: 0.75, better: 0.5 } as const;

const pressed = (): boolean =>
  game.enemies.filter((e) => e.hp > 0 && Math.abs(e.x - hero.x) <= STAND.reach).length >= STAND.crowd;

export function standFast(blow: FoeBlow): BlowAnswer {
  const rank = tech("al_stand");
  if (rank === 0 || blow.red || !pressed()) {
    return null;
  }
  return { kind: "soak", share: rank > 1 ? STAND.better : STAND.share };
}
