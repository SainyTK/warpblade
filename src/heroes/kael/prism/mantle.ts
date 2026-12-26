import { ascended, formRamp, own } from "../../../combat";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { BlowAnswer, FoeBlow } from "../../../types/moves";
import type { SpriteView } from "../../../types/stageView";
import { vfx } from "../../../vfx";

export interface MantleState {
  mantle: number;
}

export const freshMantle = (): MantleState => ({ mantle: 0 });

const MANTLE = { most: 3, safe: 0.35, chest: 18 } as const;
const ORBIT = { rx: 19, ry: 7, speed: 3, size: 1.5 } as const;

export function growMantle(): void {
  if (!ascended("k_mantle")) {
    return;
  }
  const state = own<MantleState>();
  state.mantle = Math.min(MANTLE.most, state.mantle + 1);
}

export function mantleMeets(blow: FoeBlow): BlowAnswer {
  const state = own<MantleState>();
  if (blow.red || state.mantle < 1) {
    return null;
  }
  state.mantle--;
  hero.inv = Math.max(hero.inv, MANTLE.safe);
  const x = hero.x;
  const y = hero.y - MANTLE.chest;
  vfx({ kind: "book", book: "shards", x, y, ramp: formRamp(), size: 48, life: 0.28 });
  vfx({ kind: "ring", x, y, ramp: formRamp(), radius: 26, life: 0.22, bend: 0.4 });
  sfx.shatter(1.4);
  return { kind: "stop" };
}

export const mantleViews = (): SpriteView[] =>
  Array.from({ length: own<MantleState>().mantle }, (_, i) => {
    const turn = game.t * ORBIT.speed + (i / MANTLE.most) * Math.PI * 2;
    return {
      sheet: "kael/prism",
      frame: "shard",
      x: hero.x + Math.cos(turn) * ORBIT.rx,
      y: hero.y - MANTLE.chest + Math.sin(turn) * ORBIT.ry,
      face: 1,
      scaleX: ORBIT.size,
      scaleY: ORBIT.size,
      layer: Math.sin(turn) > 0 ? "front" : "back",
    };
  });
