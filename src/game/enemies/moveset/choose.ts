import { BOSS_PHASES } from "../../../constants/bossFight";
import type { Enemy } from "../../../types/enemy";
import type { FoeAttack } from "../../../types/foeMoves";
import { hero, rng } from "../../state";
import { facesHero } from "../facing";
import { lastAttack } from "./acting";

const USUAL_LIFT = 40;
const REPEAT = 0.35;

export function phaseOf(e: Enemy): 1 | 2 | 3 {
  if (e.rank === "minion") {
    return 1;
  }
  const share = e.hp / e.max;
  return share <= BOSS_PHASES.third ? 3 : share <= BOSS_PHASES.second ? 2 : 1;
}

function fits(e: Enemy, attack: FoeAttack): boolean {
  const gap = Math.abs(hero.x - e.x);
  const [near, far] = attack.reach;
  return (
    gap >= near &&
    gap <= far &&
    Math.abs(hero.y - e.y) <= (attack.lift ?? USUAL_LIFT) &&
    phaseOf(e) >= (attack.phase ?? 1) &&
    (attack.when?.(e) ?? true)
  );
}

export function chooseAttack(e: Enemy, attacks: readonly FoeAttack[]): FoeAttack | null {
  if (e.cd > 0 || hero.state === "dead" || !facesHero(e)) {
    return null;
  }
  const open = attacks.filter((attack) => fits(e, attack));
  if (!open.length) {
    return null;
  }
  const last = lastAttack(e);
  const weigh = (a: FoeAttack): number => (a.weight ?? 1) * (a.id === last && open.length > 1 ? REPEAT : 1);
  let roll = rng.next() * open.reduce((sum, a) => sum + weigh(a), 0);
  for (const attack of open) {
    roll -= weigh(attack);
    if (roll < 0) {
      return attack;
    }
  }
  return open[open.length - 1];
}
