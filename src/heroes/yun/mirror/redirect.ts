import { form, formRamp, start, strike, tech } from "../../../combat";
import { hero, progress } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { FoeBlow } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { throwFoe } from "./crash";

const WINDOW = 0.3;
const LONG_WINDOW = 0.45;
const REACH = 110;
const FORCE = 2;
const CHEST = 18;

export const redirectWindow = (): number => (tech("yu_mi_turn") > 0 ? LONG_WINDOW : WINDOW);

export const redirecting = (): boolean => hero.run?.id === "redirect" && hero.run.t <= redirectWindow();

export function turnBlow(blow: FoeBlow, pose = true): void {
  const side = -(Math.sign(blow.fromX - hero.x) || hero.face);
  const far = hero.x + side * REACH;
  const power = (FORCE * blow.damage) / Math.max(1, progress.stats.ad * form().stats.attack);
  const ramp = formRamp();
  vfx({ kind: "line", x: blow.fromX, y: hero.y - CHEST, toX: far, toY: hero.y - CHEST, width: 7, ramp, life: 0.2 });
  vfx({
    kind: "book",
    book: "crescent",
    x: hero.x + side * 30,
    y: hero.y - CHEST,
    face: side,
    ramp,
    size: 70,
    life: 0.24,
  });
  const hits = strike(
    [Math.min(hero.x, far), hero.y - 64, Math.max(hero.x, far), hero.y + 4],
    { power, breaks: 2, push: 200, around: true, weight: "heavy" },
    { kind: "core", move: "redirect" },
  );
  if (tech("yu_mi_turn") > 1) {
    for (const { foe } of hits) {
      throwFoe(foe, side);
    }
  }
  shake(0.16, 2.4);
  sfx.parry();
  if (pose) {
    start("turn", { face: hero.face });
  }
}
