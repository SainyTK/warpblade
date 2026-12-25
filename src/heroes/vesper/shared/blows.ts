import { boxFrom, breakFoe, isBroken, steeled, winding } from "../../../combat";
import { enemyBox } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { boxHit } from "../../../game/world";
import type { Enemy } from "../../../types/enemy";
import type { HitSpec, Landed, MoveRun } from "../../../types/moves";
import { feebleShare } from "./balance";
import type { Blade, BladeMark } from "./blades";
import { mark } from "./marks";

const DAWN_BREAK = 0.5;
const FEEBLE_TAG = "feeble";

export const FEEBLE_RUN = 1;

const guarded = (e: Enemy): boolean =>
  e.hp > 0 && !isBroken(e) && (steeled(e) || (winding(e) && e.duel.tell === "gold"));

function dawnEdge(spec: HitSpec): HitSpec {
  const box = boxFrom(hero.x, hero.y, hero.face, spec.box);
  if (!game.enemies.some((e) => guarded(e) && boxHit(box, enemyBox(e)))) {
    return spec;
  }
  return { ...spec, kind: "heavy", breaks: 1, weight: "heavy" };
}

function feeble(spec: HitSpec): HitSpec {
  return {
    ...spec,
    kind: "light",
    breaks: 0,
    weight: "light",
    launch: undefined,
    pull: undefined,
    stun: undefined,
    tag: FEEBLE_TAG,
  };
}

export function weaken(run: MoveRun): void {
  if (run.n === FEEBLE_RUN) {
    run.fresh = Math.min(run.fresh, feebleShare());
  }
}

export function shapeBlade(spec: HitSpec, blade: Blade, weak: boolean, heavy: boolean): HitSpec {
  if (weak) {
    return feeble(spec);
  }
  return blade === "dawn" && !heavy ? dawnEdge(spec) : spec;
}

export const isFeeble = (hit: Landed): boolean => hit.spec.tag === FEEBLE_TAG;

export function landBlade(hit: Landed, what: BladeMark): void {
  if (isFeeble(hit)) {
    return;
  }
  if (what === "dawn" && hit.kind === "light" && !hit.killed) {
    breakFoe(hit.foe, DAWN_BREAK);
  }
  mark(hit.foe, what);
}
