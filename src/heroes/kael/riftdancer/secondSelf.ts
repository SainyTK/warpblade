import { ascended, bodyView, boxFrom, formRamp, own, strike } from "../../../combat";
import { hero } from "../../../game/state";
import { surfaceBelow } from "../../../game/world";
import type { HitSpec, MoveRun } from "../../../types/moves";
import type { SpriteView } from "../../../types/stageView";
import type { Point } from "../../../types/world";
import { vfx } from "../../../vfx";
import { swordsOut, type ThrownSword } from "../shared/sword";

export interface SelfState {
  selfRun: MoveRun | null;
  selfStruck: readonly HitSpec[];
}

export const freshSelf = (): SelfState => ({ selfRun: null, selfStruck: [] });

const SELF = { share: 0.4, behind: 16, stands: 44, chest: 17, push: 30 } as const;
const LOOK = { alpha: 0.6, tint: 0.55, radius: 34, width: 10, life: 0.13 } as const;

const copies = (run: MoveRun | null): run is MoveRun =>
  ascended("k_second") &&
  run !== null &&
  run.def.kind !== "execute" &&
  (run.def.button === "light" || run.def.button === "heavy") &&
  (run.def.hits?.length ?? 0) > 0;

const standing = (): readonly ThrownSword[] => swordsOut().filter((sword) => !sword.flying);

function feetOf(sword: ThrownSword): Point {
  const floor = surfaceBelow(sword.x, sword.y);
  return {
    x: sword.x - hero.face * SELF.behind,
    y: floor - sword.y < SELF.stands ? floor : sword.y + SELF.chest,
  };
}

const blowsOf = (hit: HitSpec): number =>
  hit.every ? 1 + Math.floor(((hit.until ?? hit.at) - hit.at) / hit.every) : 1;

function strikeAt({ x, y }: Point, run: MoveRun, hit: HitSpec): void {
  const quick = run.def.button === "light";
  vfx({
    kind: "arc",
    x: x + hero.face * 2,
    y: y - SELF.chest,
    face: hero.face,
    ramp: formRamp(),
    radius: LOOK.radius,
    from: 120,
    to: -60,
    width: LOOK.width,
    life: LOOK.life,
  });
  strike(
    boxFrom(x, y, hero.face, hit.box),
    {
      power: hit.power * blowsOf(hit) * SELF.share,
      breaks: quick ? 0 : hit.breaks,
      push: SELF.push,
      weight: "light",
    },
    { kind: quick ? "evade" : "core", move: "self", fromX: x },
  );
}

export function tickSelf(): void {
  const run = hero.run;
  if (!copies(run)) {
    return;
  }
  const state = own<SelfState>();
  if (state.selfRun !== run) {
    Object.assign(state, { selfRun: run, selfStruck: [] });
  }
  const due = (run.def.hits ?? []).filter((hit) => run.t >= hit.at && !state.selfStruck.includes(hit));
  if (!due.length) {
    return;
  }
  state.selfStruck = [...state.selfStruck, ...due];
  for (const sword of standing()) {
    for (const hit of due) {
      strikeAt(feetOf(sword), run, hit);
    }
  }
}

export function selfViews(): SpriteView[] {
  if (!copies(hero.run)) {
    return [];
  }
  const body = bodyView();
  return standing().map((sword) => ({
    ...body,
    ...feetOf(sword),
    alpha: LOOK.alpha,
    tint: formRamp()[2],
    tintAmount: LOOK.tint,
    layer: "back",
  }));
}
