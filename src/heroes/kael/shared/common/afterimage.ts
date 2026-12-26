import { addObject, boxFrom, ghost, own, slash, strike, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import { sfx } from "../../../../services/audio";
import type { HitSpec, MoveRun } from "../../../../types/moves";

export interface ImageState {
  imageFor: number;
}

export const freshImage = (): ImageState => ({ imageFor: 0 });

const IMAGE = { ready: 1.1, behind: 0.11, share: 0.65, push: 30 } as const;
const LOOK = { radius: 36, from: 130, to: -70, width: 9, life: 0.14 } as const;
const GHOST_LIFE = 0.2;

function strikeAgain(hit: HitSpec, quick: boolean): void {
  ghost(GHOST_LIFE);
  slash(LOOK);
  strike(
    boxFrom(hero.x, hero.y, hero.face, hit.box),
    { power: hit.power * IMAGE.share, breaks: quick ? 0 : hit.breaks, push: IMAGE.push, weight: "light" },
    { kind: quick ? "evade" : "core", move: "image" },
  );
  sfx.swing(1.3);
}

export function imageBegan(run: MoveRun): void {
  const state = own<ImageState>();
  const hit = run.def.hits?.[0];
  const button = run.def.button;
  if (state.imageFor <= 0 || !hit || run.def.kind === "execute" || (button !== "light" && button !== "heavy")) {
    return;
  }
  state.imageFor = 0;
  let left = hit.at + IMAGE.behind;
  let blows = tech("k_image");
  addObject({
    step(dt) {
      left -= dt;
      if (left > 0) {
        return true;
      }
      strikeAgain(hit, button === "light");
      blows--;
      left = IMAGE.behind;
      return blows > 0;
    },
  });
}

export function imageEnded(run: MoveRun): void {
  if (run.def.button === "evade" && tech("k_image") > 0) {
    own<ImageState>().imageFor = IMAGE.ready;
  }
}

export function tickImage(dt: number): void {
  const state = own<ImageState>();
  state.imageFor = Math.max(0, state.imageFor - dt);
}
