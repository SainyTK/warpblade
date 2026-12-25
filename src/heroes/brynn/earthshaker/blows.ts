import { ascended, boxFrom, formRamp, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { dust, shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { isTrue } from "../shared/charge";
import { roarAround } from "../shared/roar";
import { sendWave } from "../shared/wave";
import { hurlSlab, smashSlab } from "./rock";
import { raiseSlab, slabsIn, standingSlabs } from "./slabs";

const WAVES = [
  { reach: 70, size: 12, power: 1.2, slab: false },
  { reach: 120, size: 16, power: 1.5, slab: true },
  { reach: 180, size: 20, power: 2, slab: true },
] as const;
const TRUE_REACH = 1.3;
const HEART_GAP = 26;
const HEAVE = { first: 40, gap: 30, count: 3 } as const;
const ROAR = { radius: 74, power: 0.8 } as const;
const TACKLES: ReadonlySet<string> = new Set(["tackle", "ram", "lift"]);
const WAVE_HALF = 10;

const waveReach = (reach: number, clean: boolean): number =>
  reach * (clean ? TRUE_REACH : 1) * (tech("br_es_wave") > 0 ? 1.5 : 1);

function smashOnLine(x: number, y: number, face: number): void {
  for (const slab of slabsIn([x - WAVE_HALF, y - 30, x + WAVE_HALF, y])) {
    smashSlab(slab, face);
  }
}

function heartOfTheMountain(x: number, y: number, face: number): void {
  if (tech("br_es_heart") > 1) {
    for (const slab of standingSlabs()) {
      smashSlab(slab, Math.sign(slab.x - hero.x) || face);
    }
  }
  raiseSlab(x - face * HEART_GAP, y);
  raiseSlab(x + face * HEART_GAP, y);
}

/** a released charge sends a wave along the floor; tier two and three raise a slab where it runs out */
export function releaseWave(tier: 1 | 2 | 3, run: MoveRun): void {
  const clean = isTrue(run.n);
  const wave = WAVES[tier - 1];
  const face = hero.face;
  const slab = wave.slab || ascended("br_es_faults");
  sendWave({
    x: hero.x + face * 26,
    y: hero.y,
    face,
    reach: waveReach(wave.reach, clean),
    blow: { power: wave.power, breaks: 1, launch: tech("br_es_wave") > 1 ? -240 : -60, push: 60 },
    options: { kind: "heavy", move: "wave" },
    size: wave.size * (clean ? 1.3 : 1),
    passes: (x, y) => smashOnLine(x, y, face),
    ended(x, y) {
      if (!slab) {
        return;
      }
      raiseSlab(x, y);
      if (tier === 3 && clean && tech("br_es_heart") > 0) {
        heartOfTheMountain(x, y, face);
      }
    },
  });
}

/** a heavy blow that reaches a slab smashes it into rock; a tackle tears it up and rolls it */
export function strikeSlabs(run: MoveRun): void {
  for (const spec of run.def.hits ?? []) {
    const kind = spec.kind ?? run.def.kind ?? run.def.button;
    const live = run.t >= spec.at && run.t <= (spec.until ?? spec.at);
    if (!live || kind === "light" || kind === "evade") {
      continue;
    }
    for (const slab of slabsIn(boxFrom(hero.x, hero.y, hero.face, spec.box))) {
      if (TACKLES.has(run.id)) {
        hurlSlab(slab, hero.face);
      } else {
        smashSlab(slab, hero.face);
      }
    }
  }
}

/** a plunge meets the floor: the slabs beside it break */
export function plungeSlabs(): void {
  for (const slab of slabsIn([hero.x - 40, hero.y - 40, hero.x + 40, hero.y])) {
    smashSlab(slab, Math.sign(slab.x - hero.x) || hero.face);
  }
}

export function roarSlabs(): void {
  roarAround(tech("br_roar") > 0 ? ROAR.radius * 1.5 : ROAR.radius, ROAR.power);
  for (const slab of standingSlabs()) {
    smashSlab(slab, Math.sign(slab.x - hero.x) || hero.face);
  }
}

/** Upheaval: a row of tall slabs bursts up ahead, throwing what stands or flies low over them */
export function heave(): void {
  const count = HEAVE.count + (tech("br_es_heave") > 0 ? 1 : 0);
  const sides = tech("br_es_heave") > 1 ? [hero.face, -hero.face] : [hero.face];
  for (const side of sides) {
    for (let i = 0; i < count; i++) {
      raiseSlab(hero.x + side * (HEAVE.first + i * HEAVE.gap), hero.y, true);
    }
  }
  shake(0.2, 2.6);
  sfx.boom();
}

export function fault(run: MoveRun): void {
  const clean = isTrue(run.n);
  const ramp = formRamp();
  const x = hero.x + hero.face * 40;
  strikeAround(
    x,
    hero.y - 12,
    clean ? 90 : 70,
    { power: 1.3, breaks: 1, launch: -260, push: 80 },
    {
      kind: "heavy",
      move: "fault",
    },
  );
  vfx({ kind: "book", book: "groundWave", x, y: hero.y, ramp, size: clean ? 140 : 100, life: 0.34 });
  vfx({
    kind: "sparks",
    x,
    y: hero.y - 4,
    ramp,
    count: clean ? 22 : 12,
    angle: 90,
    spread: 110,
    speed: 240,
    gravity: 600,
    life: 0.7,
    length: 3,
  });
  dust(x, hero.y, 12);
  if (clean) {
    vfx({ kind: "punch", x, y: hero.y - 20, zoom: 0.1, life: 0.4 });
    vfx({ kind: "impactFrame", life: 0.06 });
    shake(0.35, 5);
  } else {
    shake(0.22, 3);
  }
  sfx.boom();
}
