import { bookAt, doAt, formRamp, ghost, own, start, strikeAround, strikeFoe, tech } from "../../../combat";
import { enemyCenter, enemyHalfWidth } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import { moveHeroX } from "../../../game/terrain";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { BlowAnswer, Button, FoeBlow, MoveDef } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { runFarther } from "./common";

export interface RiposteState {
  met: Enemy | null;
}

export const freshRiposte = (): RiposteState => ({ met: null });

const STANCE = 0.35;
const LONG_STANCE = 0.45;
const OPEN = 0.25;
const CHOICE = 0.6;
const CHEST = 17;
const BEHIND = 14;
const MET = { breaks: 1, stagger: 0.9 } as const;
const DISARM = { power: 1.2, breaks: 3, stun: 1.1 } as const;
const DISARM_SPREAD = { radius: 52, power: 1, breaks: 1 } as const;
const RUN_THROUGH = { power: 4.5, breaks: 1 } as const;

const metFoe = (): Enemy | null => {
  const foe = own<RiposteState>().met;
  return foe && foe.hp > 0 ? foe : null;
};

function disarm(): void {
  const foe = metFoe();
  if (!foe) {
    return;
  }
  const [x, y] = enemyCenter(foe);
  const breaks = DISARM.breaks + (tech("ce_disarm") > 0 ? 1 : 0);
  strikeFoe(foe, { ...DISARM, breaks, weight: "heavy", push: 30 }, { kind: "core", move: "disarm" });
  if (tech("ce_disarm") > 1) {
    strikeAround(
      x,
      y,
      DISARM_SPREAD.radius,
      { power: DISARM_SPREAD.power, breaks: DISARM_SPREAD.breaks, push: 60 },
      { kind: "core", move: "disarm", but: new Set([foe]) },
    );
  }
  vfx({ kind: "sparks", x, y: y - 6, ramp: formRamp(), count: 10, angle: 80, spread: 40, speed: 260, life: 0.4 });
  sfx.parry();
}

function runThrough(): void {
  const foe = metFoe();
  if (!foe) {
    return;
  }
  const from = hero.x;
  const behind = moveHeroX(hero.x, hero.y, foe.x + hero.face * (enemyHalfWidth(foe) + BEHIND));
  ghost(0.3);
  strikeFoe(foe, { ...RUN_THROUGH, weight: "heavy" }, { kind: "core", move: "runThrough", fromX: from });
  const to = runFarther(foe, behind);
  hero.x = to;
  vfx({
    kind: "line",
    x: from,
    y: hero.y - CHEST,
    toX: to,
    toY: hero.y - CHEST,
    width: 7,
    ramp: formRamp(),
    life: 0.22,
  });
  sfx.lunge();
}

export const RIPOSTE_MOVES: Readonly<Record<string, MoveDef>> = {
  riposte: {
    name: "Riposte",
    button: "core",
    time: STANCE + OPEN,
    cancel: STANCE + OPEN,
    gravity: 0.4,
    always: true,
    frames: [
      { at: 0, frame: "riposte", squash: [0.95, 1.05] },
      { at: STANCE, frame: "riposteMiss", squash: [1.04, 0.97] },
    ],
    cues: [bookAt(0.02, { book: "cross", ahead: 16, up: 22, size: 14, life: 0.12, angle: 45 })],
  },
  parried: {
    name: "Riposte",
    button: "core",
    time: CHOICE,
    cancel: 0,
    link: 0,
    turns: false,
    always: true,
    safe: [0, 0.2],
    frames: [{ at: 0, frame: "parried", squash: [1.12, 0.9] }],
  },
  disarm: {
    name: "Disarm",
    button: "core",
    time: 0.4,
    cancel: 0.26,
    turns: false,
    always: true,
    frames: [
      { at: 0, frame: "parried", squash: [0.96, 1.04] },
      { at: 0.05, frame: "disarm", squash: [1.1, 0.92] },
    ],
    cues: [
      doAt(0.07, disarm),
      bookAt(0.07, { book: "crescentThin", ahead: 18, up: 24, size: 40, life: 0.14, angle: 70 }),
    ],
  },
  runThrough: {
    name: "Run Through",
    button: "core",
    time: 0.46,
    cancel: 0.32,
    turns: false,
    always: true,
    through: true,
    gravity: 0,
    safe: [0, 0.3],
    frames: [
      { at: 0, frame: "parried", squash: [0.92, 1.06] },
      { at: 0.06, frame: "runThrough", squash: [1.3, 0.8] },
    ],
    cues: [doAt(0.07, runThrough)],
  },
};

const inFront = (blow: FoeBlow): boolean => tech("ce_riposte") > 1 || Math.sign(blow.fromX - hero.x) !== -hero.face;

const stance = (): number => (tech("ce_riposte") > 0 ? LONG_STANCE : STANCE);

export const inStance = (): boolean => hero.run?.id === "riposte" && hero.run.t <= stance();

export const choosing = (): boolean => hero.run?.id === "parried" && metFoe() !== null;

export function riposte(blow: FoeBlow, red = false): BlowAnswer {
  if (!inStance() || !inFront(blow) || (blow.red && !red)) {
    return null;
  }
  if (blow.shot || !blow.foe) {
    return { kind: "counter", breaks: 0 };
  }
  own<RiposteState>().met = blow.foe;
  start("parried");
  return { kind: "counter", ...MET };
}

export function choose(button: Button): boolean {
  if (button === "light") {
    return start("disarm");
  }
  if (button === "heavy") {
    return start("runThrough");
  }
  return false;
}
