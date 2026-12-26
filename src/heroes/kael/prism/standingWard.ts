import { addObject, formRamp, type HeroObject, objectsTagged } from "../../../combat";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { BlowAnswer, FoeBlow } from "../../../types/moves";
import type { SpriteView } from "../../../types/stageView";
import { vfx } from "../../../vfx";
import { refract } from "./light";

const TAG = "standingWard";
const STANDS = { seconds: 4, blows: 3, ahead: 18, reach: 64, level: 50, breaks: 1, stagger: 0.7 } as const;
const PANES = [
  { up: 9, out: 0, angle: 8, size: 1.7 },
  { up: 22, out: 3, angle: -6, size: 2.1 },
  { up: 36, out: 0, angle: 10, size: 1.7 },
] as const;
const FADE = 0.5;

interface StandingWard extends HeroObject {
  x: number;
  y: number;
  blows: number;
  spend(): void;
}

const standing = (): StandingWard | undefined => objectsTagged(TAG).at(0) as StandingWard | undefined;

function crumble(ward: StandingWard): void {
  vfx({ kind: "book", book: "shards", x: ward.x, y: ward.y - 22, ramp: formRamp(), size: 56, life: 0.3 });
  sfx.shatter(1.2);
}

export function leaveWard(): void {
  standing()?.spend();
  const face = hero.face;
  let left: number = STANDS.seconds;
  const ward: StandingWard = {
    tag: TAG,
    x: hero.x + face * STANDS.ahead,
    y: hero.y,
    blows: STANDS.blows,
    spend() {
      left = 0;
    },
    step(dt) {
      left -= dt;
      if (left > 0 && ward.blows > 0) {
        return true;
      }
      crumble(ward);
      return false;
    },
    views: () =>
      PANES.map(
        (pane, i): SpriteView => ({
          sheet: "kael/prism",
          frame: "shard",
          x: ward.x + face * pane.out,
          y: ward.y - pane.up + Math.sin(game.t * 3 + i) * 0.8,
          face,
          angle: pane.angle,
          scaleX: pane.size,
          scaleY: pane.size,
          alpha: Math.min(1, left / FADE),
          layer: "front",
        }),
      ),
  };
  addObject(ward);
  sfx.block();
}

export function standingWardMeets(blow: FoeBlow): BlowAnswer {
  const ward = standing();
  if (!ward || blow.red) {
    return null;
  }
  const gap = ward.x - hero.x;
  const between = Math.sign(blow.fromX - hero.x) === Math.sign(gap);
  if (!between || Math.abs(gap) > STANDS.reach || Math.abs(ward.y - hero.y) > STANDS.level) {
    return null;
  }
  ward.blows--;
  refract(blow.foe);
  return { kind: "counter", breaks: STANDS.breaks, stagger: STANDS.stagger };
}
