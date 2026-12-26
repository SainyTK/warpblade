import { GROUND } from "../../../constants/stage";
import type { Enemy } from "../../../types/enemy";
import type { PaintedFoe } from "../../../types/foeMoves";
import { hero, rng } from "../../state";
import type { AttackColor, EnemyKind } from "../kinds/kind";
import { actingOf } from "./acting";
import { checkAttacks } from "./rules";
import { standIn } from "./standIn";
import { restOf, stepPaintedFoe } from "./step";

const HERO_CHEST = 18;
const RIFT_SHARE = 0.55;

const colorNow = (e: Enemy): AttackColor | null =>
  e.state === "wind" || e.state === "swipe" ? (actingOf(e)?.attack.color ?? null) : null;

function clipsNow(e: Enemy): readonly string[] {
  const id = actingOf(e)?.attack.id;
  if (id === undefined) {
    return [];
  }
  if (e.state === "wind") {
    return [`${id}/wind`];
  }
  if (e.state === "swipe") {
    return [id, "strike"];
  }
  return e.state === "recover" ? [`${id}/recover`] : [];
}

export function paintedFoe(foe: PaintedFoe): EnemyKind {
  checkAttacks(foe.attacks);
  const { half, tall } = foe.body;
  const floats = foe.gait.style === "float";
  const above = foe.gait.style === "float" ? foe.gait.height : 0;
  const [least, most] = foe.first ?? [0.6, 1.4];
  return {
    flies: floats,
    box: floats
      ? (e) => [e.x - half, e.y - tall / 2, e.x + half, e.y + tall / 2]
      : (e) => [e.x - half, e.y - tall, e.x + half, e.y],
    center: floats ? (e) => [e.x, e.y] : (e) => [e.x, e.y - tall / 2],
    rest: restOf(foe),
    firstCooldown: () => rng.range(least, most),
    rift: floats
      ? { height: half + tall / 2, y: () => Math.max(24, hero.y - HERO_CHEST - above), riftY: (y) => y }
      : { height: tall * RIFT_SHARE, y: () => GROUND, riftY: () => GROUND - tall / 2 },
    update: (e, dt) => stepPaintedFoe(foe, e, dt),
    draw: standIn(foe),
    duel: { role: foe.role, attacks: {}, pick: colorNow, breakBar: foe.breakBar },
    glow: { radius: half + tall * 0.4, color: foe.light, eyeY: floats ? 0 : -tall * 0.3 },
    guardFrom: foe.guards ? 1 : undefined,
    artClips: clipsNow,
    ...foe.more,
  };
}
