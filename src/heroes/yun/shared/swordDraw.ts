import { formRamp } from "../../../combat";
import { character, hero } from "../../../game/state";
import type { SpriteView } from "../../../types/stageView";
import { sheetId } from "../../../utils/forms";
import { vfx } from "../../../vfx";
import { type FlyingSword, REST_SECONDS } from "./swordTypes";

const STUCK_ANGLE = -76;
const DEG = 180 / Math.PI;
const TRAIL = 3;

export function trail(sword: FlyingSword, fromX: number, fromY: number): void {
  const width = TRAIL * sword.size;
  vfx({ kind: "line", x: fromX, y: fromY, toX: sword.x, toY: sword.y, width, ramp: formRamp(), life: 0.1 });
}

export function settleSparks(sword: FlyingSword): void {
  vfx({
    kind: "sparks",
    x: sword.x,
    y: sword.y,
    ramp: formRamp(),
    count: 4,
    angle: 90,
    spread: 80,
    speed: 110,
    life: 0.16,
  });
}

function angleOf(sword: FlyingSword): number {
  if (sword.mode === "planted" && !sword.foe && !sword.high) {
    return sword.dx < 0 ? -180 - STUCK_ANGLE : STUCK_ANGLE;
  }
  return Math.atan2(-sword.dy, sword.dx) * DEG;
}

export function swordView(sword: FlyingSword): SpriteView {
  return {
    sheet: sheetId(character, hero.form),
    frame: "sword",
    x: sword.x,
    y: sword.y,
    face: 1,
    angle: angleOf(sword),
    scaleX: sword.size,
    scaleY: sword.size,
    layer: "front",
    rim: sword.mode !== "planted" ? undefined : formRamp()[sword.kept >= REST_SECONDS ? 0 : 2],
  };
}
