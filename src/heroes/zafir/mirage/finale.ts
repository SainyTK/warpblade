import { own, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { Landed, MoveRun } from "../../../types/moves";
import { PLAIN_TAG } from "../shared/blows";
import { type Mirage, mirages } from "../shared/mirage";
import { momentumPower } from "../shared/momentum";
import { endWithBlow } from "./glass";
import { later } from "./later";
import { chestOf, drawCut } from "./look";

const FROM = 3;
const DIVE = { gap: 0.05, back: 0.24, beyond: 28, power: 0.95, breaks: 0.5, push: 20, half: 12, height: 60 } as const;
const STAYS = 0.18;

export interface FinaleState {
  finale: MoveRun | null;
}

export const freshFinale = (): FinaleState => ({ finale: null });

export const finaleReady = (): boolean => tech("za_mir_finale") > 0 && mirages().length >= FROM;

function dive(m: Mirage, toX: number, foe: Enemy): void {
  if (m.gone) {
    return;
  }
  const from = chestOf(m);
  const [left, right] = m.x < toX ? [m.x, toX] : [toX, m.x];
  const onLine = (e: Enemy): boolean =>
    e.x >= left - DIVE.half && e.x <= right + DIVE.half && Math.abs(e.y - m.y) < DIVE.height;
  const power = DIVE.power * momentumPower();
  for (const e of game.enemies.filter((other) => other.hp > 0 && (other === foe || onLine(other)))) {
    strikeFoe(
      e,
      { power, breaks: DIVE.breaks, push: DIVE.push, tag: PLAIN_TAG },
      { kind: "heavy", move: "finale", fromX: from[0] },
    );
  }
  m.face = Math.sign(toX - m.x) || m.face;
  m.x = toX;
  m.frame = "flingB";
  drawCut(from, foe.hp > 0 ? enemyCenter(foe) : chestOf(m), 6);
  drawCut(from, chestOf(m), 3);
  sfx.swing(1.5);
}

export function callFinale(hit: Landed): void {
  const state = own<FinaleState>();
  if (!state.finale || state.finale !== hero.run) {
    return;
  }
  state.finale = null;
  const { foe } = hit;
  const returns = tech("za_mir_finale") > 1;
  mirages().forEach((m, i) => {
    const home = m.x;
    const side = Math.sign(foe.x - home) || m.face;
    const at = DIVE.gap * (i + 1);
    later(at, () => dive(m, foe.x + side * DIVE.beyond, foe));
    if (returns) {
      later(at + DIVE.back, () => dive(m, home, foe));
      return;
    }
    if (tech("za_mir_kick") < 2) {
      later(at + STAYS, () => endWithBlow(m));
    }
  });
}

export function dropFinale(run: MoveRun): void {
  const state = own<FinaleState>();
  if (state.finale !== run) {
    return;
  }
  state.finale = null;
  if (tech("za_mir_kick") < 2) {
    for (const m of mirages()) {
      endWithBlow(m);
    }
  }
}
