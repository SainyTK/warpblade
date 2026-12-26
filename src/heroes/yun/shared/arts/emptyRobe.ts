import { addObject, formRamp, strikeAround, tech } from "../../../../combat";
import { addDecoy, type Decoy, removeDecoy } from "../../../../game/decoys";
import { character, hero } from "../../../../game/state";
import { sfx } from "../../../../services/audio";
import type { SpriteView } from "../../../../types/stageView";
import { sheetId } from "../../../../utils/forms";
import { vfx } from "../../../../vfx";

const SECONDS = 2.5;
const REACH = 90;
const CHEST = 18;
const FADE = 0.3;
const BURST = { radius: 62, power: 1.6, breaks: 2, push: 110 } as const;

interface Robe {
  x: number;
  y: number;
  face: number;
  left: number;
}

const robeView = (robe: Robe): SpriteView => ({
  sheet: sheetId(character, hero.form),
  frame: "idle1",
  x: robe.x,
  y: robe.y,
  face: robe.face,
  layer: "back",
  tint: formRamp()[1],
  tintAmount: 0.7,
  alpha: 0.7,
  rim: formRamp()[2],
  dissolve: robe.left < FADE ? 1 - robe.left / FADE : 0,
});

function goOut(robe: Robe): void {
  const y = robe.y - CHEST;
  const ramp = formRamp();
  vfx({ kind: "book", book: "smoke", x: robe.x, y, ramp, size: 30, life: 0.24, alpha: 0.7 });
  if (tech("yu_robe") < 2) {
    return;
  }
  vfx({ kind: "ring", x: robe.x, y, ramp, radius: BURST.radius, life: 0.28, bend: 0.5 });
  vfx({ kind: "book", book: "burstHeavy", x: robe.x, y, ramp, size: 70, life: 0.22 });
  strikeAround(robe.x, y, BURST.radius, BURST, { kind: "core", move: "robe" });
  sfx.shatter(1.1);
}

export function leaveRobe(): void {
  if (tech("yu_robe") === 0) {
    return;
  }
  const robe: Robe = { x: hero.x, y: hero.y, face: hero.face, left: SECONDS };
  const decoy: Decoy = {
    x: robe.x,
    y: robe.y,
    reach: REACH,
    struck() {
      vfx({ kind: "sparks", x: robe.x, y: robe.y - CHEST, ramp: formRamp(), count: 6, spread: 160, speed: 120 });
      sfx.swing(0.8);
    },
  };
  addDecoy(decoy);
  addObject({
    tag: "robe",
    step(dt) {
      robe.left -= dt;
      if (robe.left > 0) {
        return true;
      }
      removeDecoy(decoy);
      goOut(robe);
      return false;
    },
    views: () => [robeView(robe)],
  });
}
