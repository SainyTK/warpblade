import { ascended, breakFoe, formRamp, heal, isBroken, own, tech } from "../../../combat";
import { enemyBox, enemyCenter, enemyHalfWidth } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { vfx } from "../../../vfx";
import { gainTempo, tempoCap } from "../shared/tempo";
import { collectDebt } from "./debt";
import { quarrelShare } from "./quarrel";
import { duelBegins, poiseShare } from "./untouched";

export interface RivalState {
  rival: Enemy | null;
  points: number;
  ringIn: number;
  feud: boolean;
  scored: number;
  untried: boolean;
  saluted: WeakSet<Enemy>;
}

export const freshRival = (): RivalState => ({
  rival: null,
  points: 0,
  ringIn: 0,
  feud: false,
  scored: 0,
  untried: false,
  saluted: new WeakSet(),
});

const RIVAL_TAKES = { named: 1.25, badBlood: 1.4 } as const;
const SIGHT = { ahead: 170, behind: 6, high: 120 } as const;
const NEXT_REACH = 140;
const RING_EVERY = 0.18;
const POINTS_TO_BREAK = 3;
const QUICK_POINTS = 2;
const UTTER_BREAK = 99;
const POINT_HEAL = 0.07;
const SALUTE_TEMPO = 3;
const DEATH = { each: 0.2, most: 5 } as const;
const PIP_GAP = 7;
const PIP_ABOVE = 9;

const state = (): RivalState => own<RivalState>();

const alive = (e: Enemy): boolean => e.hp > 0 && game.enemies.includes(e);

export const rivalOf = (): Enemy | null => {
  const rival = state().rival;
  return rival && alive(rival) ? rival : null;
};

const deathShare = (): number => (ascended("ce_death") ? 1 + DEATH.each * Math.min(DEATH.most, state().scored) : 1);

export function againstRival(e: Enemy): number {
  if (e !== rivalOf()) {
    return poiseShare();
  }
  const named = tech("ce_c_mark") > 0 ? RIVAL_TAKES.badBlood : RIVAL_TAKES.named;
  return named * deathShare() * quarrelShare() * poiseShare();
}

export function opensDuel(): boolean {
  const s = state();
  const opens = s.untried;
  s.untried = false;
  return opens;
}

export function foeAhead(): Enemy | null {
  let best: Enemy | null = null;
  for (const e of game.enemies) {
    const ahead = (e.x - hero.x) * hero.face;
    const [, cy] = enemyCenter(e);
    if (e.hp <= 0 || ahead < -SIGHT.behind || ahead > SIGHT.ahead || hero.y - cy > SIGHT.high) {
      continue;
    }
    if (!best || Math.abs(e.x - hero.x) < Math.abs(best.x - hero.x)) {
      best = e;
    }
  }
  return best;
}

export function nameRival(e: Enemy): void {
  const s = state();
  const met = s.saluted.has(e);
  s.saluted.add(e);
  Object.assign(s, { rival: e, points: 0, ringIn: 0, scored: 0, untried: !met });
  duelBegins();
  if (!met && tech("ce_c_salute") > 0) {
    gainTempo(tempoCap(), SALUTE_TEMPO);
  }
  const [x, y] = enemyCenter(e);
  vfx({ kind: "ring", x, y, ramp: formRamp(), radius: 30, life: 0.3, bend: 0.4 });
  sfx.chime(0);
}

function utterBreak(e: Enemy): void {
  const [x, y] = enemyCenter(e);
  breakFoe(e, UTTER_BREAK);
  const ramp = formRamp();
  vfx({ kind: "book", book: "cross", x, y, ramp, size: 90, life: 0.32, angle: 45 });
  vfx({ kind: "punch", x, y, zoom: 0.08, life: 0.3 });
  shake(0.22, 3);
  sfx.crush();
}

export function score(): void {
  const rival = rivalOf();
  if (!rival) {
    return;
  }
  const s = state();
  s.points++;
  s.scored++;
  heal(POINT_HEAL);
  collectDebt();
  sfx.chime(4 + s.points);
  const needed = tech("ce_c_point") > 1 ? QUICK_POINTS : POINTS_TO_BREAK;
  if (s.points >= needed) {
    s.points = 0;
    utterBreak(rival);
  }
}

export function nearestTo(x: number): Enemy | null {
  let best: Enemy | null = null;
  for (const e of game.enemies) {
    if (alive(e) && Math.abs(e.x - x) < NEXT_REACH && (!best || Math.abs(e.x - x) < Math.abs(best.x - x))) {
      best = e;
    }
  }
  return best;
}

function drawRing(e: Enemy): void {
  const [, top, , bottom] = enemyBox(e);
  const [cx] = enemyCenter(e);
  const ramp = formRamp();
  const radius = enemyHalfWidth(e) + 10;
  vfx({ kind: "arc", x: cx, y: bottom, face: 1, ramp, radius, from: 0, to: 360, width: 2, squash: 0.28, life: 0.22 });
  for (let i = 0; i < state().points; i++) {
    const x = cx + (i - (state().points - 1) / 2) * PIP_GAP;
    vfx({ kind: "line", x: x - 2, y: top - PIP_ABOVE, toX: x + 2, toY: top - PIP_ABOVE, width: 4, ramp, life: 0.22 });
  }
}

function feud(rival: Enemy): void {
  const s = state();
  if (!ascended("ce_feud")) {
    return;
  }
  if (isBroken(rival) && !s.feud) {
    rival.duel.broken *= 2;
    rival.stun = Math.max(rival.stun, rival.duel.broken);
  }
  s.feud = isBroken(rival);
}

export function tickRival(dt: number): void {
  const s = state();
  if (s.rival && !alive(s.rival)) {
    const fallenAt = s.rival.x;
    Object.assign(s, { rival: null, points: 0 });
    const next = tech("ce_c_mark") > 1 ? nearestTo(fallenAt) : null;
    if (next) {
      nameRival(next);
    }
  }
  const rival = rivalOf();
  if (!rival) {
    return;
  }
  feud(rival);
  s.ringIn -= dt;
  if (s.ringIn <= 0) {
    s.ringIn = RING_EVERY;
    drawRing(rival);
  }
}
