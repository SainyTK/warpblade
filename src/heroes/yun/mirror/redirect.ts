import { form, formRamp, start, strike, tech } from "../../../combat";
import { game, hero, progress } from "../../../game/state";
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
const LAST_INSTANT = { until: 0.1, force: 2 } as const;
const HOLD = { near: 120, seconds: 1 } as const;

export const redirectWindow = (): number => (tech("yu_mi_turn") > 0 ? LONG_WINDOW : WINDOW);

export const redirecting = (): boolean => hero.run?.id === "redirect" && hero.run.t <= redirectWindow();

const atLastInstant = (): boolean =>
  tech("yu_mi_centre") > 0 && redirecting() && (hero.run?.t ?? 1) <= LAST_INSTANT.until;

function holdNearFoes(): void {
  if (tech("yu_mi_centre") < 2) {
    return;
  }
  for (const foe of game.enemies) {
    if (foe.hp > 0 && foe.rank === "minion" && Math.abs(foe.x - hero.x) < HOLD.near) {
      foe.stun = Math.max(foe.stun, HOLD.seconds);
      foe.vx = 0;
    }
  }
}

function flashCentre(): void {
  const { x } = hero;
  const y = hero.y - CHEST;
  vfx({ kind: "ring", x, y, ramp: formRamp(), radius: 60, life: 0.34, bend: 0.7 });
  vfx({ kind: "book", book: "cross", x, y, ramp: formRamp(), size: 70, life: 0.22 });
  sfx.chime(10);
}

export function turnBlow(blow: FoeBlow, pose = true): void {
  const centred = atLastInstant();
  const side = -(Math.sign(blow.fromX - hero.x) || hero.face);
  const far = hero.x + side * REACH;
  const force = FORCE * (centred ? LAST_INSTANT.force : 1);
  const power = (force * blow.damage) / Math.max(1, progress.stats.ad * form().stats.attack);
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
  if (centred) {
    flashCentre();
    holdNearFoes();
  }
  shake(0.16, 2.4);
  sfx.parry();
  if (pose) {
    start("turn", { face: hero.face });
  }
}
