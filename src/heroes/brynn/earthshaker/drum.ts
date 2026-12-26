import { formRamp, own, strikeAround, tech } from "../../../combat";
import { game, hero } from "../../../game/state";
import { dust, shake, surfaceBelow } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { HitSpec, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { isTrue } from "../shared/chargeRelease";
import { later } from "./rock";

const BEATS = { most: 5, harder: 0.2 } as const;
const BREAKING = { sight: 170, radius: 24, power: 1.2, launch: -260, gap: 0.05, size: 30 } as const;

export interface DrumState {
  beats: number;
}

export const freshDrum = (): DrumState => ({ beats: 0 });

function breakUnder(x: number, floor: number): void {
  strikeAround(
    x,
    floor - 10,
    BREAKING.radius,
    { power: BREAKING.power, breaks: 1, launch: BREAKING.launch },
    { kind: "heavy", move: "drum" },
  );
  vfx({ kind: "book", book: "pillar", x, y: floor - 14, ramp: formRamp(), size: BREAKING.size, life: 0.2 });
  dust(x, floor, 6);
}

function breakTheGround(): void {
  const under = game.enemies.filter((e) => e.hp > 0 && Math.abs(e.x - hero.x) < BREAKING.sight);
  const from = hero.y - 2;
  under.forEach((foe, i) => {
    later(BREAKING.gap * (i + 1), () => breakUnder(foe.x, surfaceBelow(foe.x, from)));
  });
  shake(0.3, 4);
  sfx.boom();
}

export function beatDrum(run: MoveRun): void {
  if (tech("br_es_drum") === 0) {
    return;
  }
  const state = own<DrumState>();
  if (!isTrue(run.n)) {
    state.beats = 0;
    return;
  }
  state.beats++;
  const strong = Math.min(BEATS.most, state.beats);
  sfx.chargeStep(strong);
  vfx({ kind: "book", book: "groundWave", x: hero.x, y: hero.y, ramp: formRamp(), size: 40 + strong * 18, life: 0.3 });
  if (state.beats % BEATS.most === 0 && tech("br_es_drum") > 1) {
    breakTheGround();
  }
}

export function drumShape(hit: HitSpec, run: MoveRun): HitSpec {
  if (tech("br_es_drum") === 0 || !isTrue(run.n)) {
    return hit;
  }
  const strong = Math.min(BEATS.most, own<DrumState>().beats);
  return { ...hit, power: hit.power * (1 + BEATS.harder * (strong - 1)) };
}
