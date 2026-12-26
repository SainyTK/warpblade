import { addObject, formRamp, own, strike, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import { sfx } from "../../../../services/audio";
import type { Enemy } from "../../../../types/enemy";
import { vfx } from "../../../../vfx";

export interface PhraseState {
  phrase: number;
}

export const freshPhrase = (): PhraseState => ({ phrase: 0 });

const EVERY = [0, 4, 2] as const;
const BLADE = {
  from: 30,
  reach: 190,
  speed: 520,
  power: 1.5,
  half: 12,
  high: 30,
  up: 18,
  size: 44,
  trail: 0.05,
} as const;

export const phraseOf = (): number => own<PhraseState>().phrase;

function sendBlade(): void {
  const { face } = hero;
  const y = hero.y - BLADE.up;
  const ramp = formRamp();
  const struck = new Set<Enemy>();
  let x = hero.x + face * BLADE.from;
  let gone = 0;
  let trail = 0;
  sfx.swing(1.4);
  addObject({
    step(dt) {
      const step = BLADE.speed * dt;
      x += face * step;
      gone += step;
      trail -= dt;
      if (trail <= 0) {
        trail = BLADE.trail;
        vfx({
          kind: "book",
          book: "crescentThin",
          x,
          y,
          face,
          ramp,
          size: BLADE.size,
          life: 0.1,
          vx: face * BLADE.speed,
        });
        vfx({ kind: "book", book: "petals", x: x - face * 14, y, ramp, size: 18, life: 0.2 });
      }
      const hits = strike(
        [x - BLADE.half, y - BLADE.high / 2, x + BLADE.half, y + BLADE.high / 2],
        { power: BLADE.power, breaks: 0, push: 30, weight: "light" },
        { kind: "evade", move: "blade", but: struck, fromX: x - face * BLADE.half },
      );
      for (const { foe } of hits) {
        struck.add(foe);
      }
      return gone < BLADE.reach;
    },
  });
}

export function growPhrase(): void {
  const state = own<PhraseState>();
  const every = EVERY[tech("ce_phrase")];
  state.phrase++;
  if (every > 0 && state.phrase % every === 0) {
    sendBlade();
  }
}

export function breakPhrase(): void {
  own<PhraseState>().phrase = 0;
}
