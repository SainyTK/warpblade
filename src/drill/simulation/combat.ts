import { cue } from "../../game/cue";
import { emitSkillEvent } from "../../game/skills/events";
import { game } from "../../game/state";
import { sfx } from "../../services/audio";
import type { Direction, DrillProfile, DrillStrikeId, Fighter, Session, Swing } from "../../types/drill";
import { smooth } from "../../utils/math";
import {
  AIR_HIT_LIFT,
  AIR_SLASHES,
  DASH_CARRY,
  KEEN_WINDOW,
  PARRY_STRIKE_LOAD,
  STRIKE_CHAIN,
  STRIKE_LEAN,
  STRIKE_RESTART,
  TARGET_RADIUS,
} from "../constants";
import { executeFollowUp } from "./followUp";
import { SWING_BODY, swingTouches } from "./swingArea";
import { hitWithSword, spendSwordBonuses } from "./swordInfusion";

const CANCEL_AFTER_HIT = 0.033;
const DASH_ATTACK_DELAY = 0.04;

export function canInterrupt(profile: DrillProfile, swing: Swing | null): boolean {
  return !swing || swing.age >= profile.strikes[swing.kind].hit + CANCEL_AFTER_HIT;
}

function pathClear(h: Fighter): boolean {
  return !game.enemies.some((foe) => {
    const ahead = (foe.x - h.x) * h.face;
    return foe.hp > 0 && ahead >= 0 && ahead <= STRIKE_LEAN.clearance && Math.abs(foe.y - h.y) <= SWING_BODY;
  });
}

function strikeStep({ profile, fighter: h }: Session, { kind, carry }: Swing, dir: Direction): number {
  const { step } = profile.strikes[kind];
  if (dir === -h.face) {
    return 0;
  }
  const lean = dir === h.face ? STRIKE_LEAN.push : 0;
  return lean + carry > 0 && pathClear(h) ? step + lean + carry : step;
}

export function strikeTravel(session: Session, swing: Swing, dir: Direction, dt: number): number {
  const { hit } = session.profile.strikes[swing.kind];
  const progress = (t: number): number => smooth(hit * 0.48, hit + 0.055, t);
  return ((progress(swing.age + dt) - progress(swing.age)) * strikeStep(session, swing, dir)) / dt;
}

const airSlashesLeft = ({ fighter, modifiers }: Session): boolean =>
  fighter.airSlashes < AIR_SLASHES + modifiers.airSlashes;

function impact(session: Session, swing: Swing): void {
  const { kind, keen } = swing;
  const { fighter: h, profile, modifiers } = session;
  const strike = profile.strikes[kind];
  const reach = strike.reach * modifiers.strikeReach;
  const damage =
    profile.attack * strike.damage * modifiers.strikeDamage * (strike.finisher ? modifiers.finisherDamage : 1);
  const heavy = strike.finisher || strike.force?.heavy === true;
  let landed = false;
  const near = h.x - h.face * TARGET_RADIUS;
  const far = h.x + h.face * (reach + TARGET_RADIUS);
  const back = strike.behind ? h.x - h.face * (strike.behind.reach * modifiers.strikeReach + TARGET_RADIUS) : near;
  for (const enemy of [...game.enemies]) {
    const ahead = swingTouches(enemy, near, far, h.y, strike.height);
    if (!ahead && !swingTouches(enemy, near, back, h.y, strike.height)) {
      continue;
    }
    const dealt = ahead ? damage : damage * (strike.behind?.share ?? 0);
    if (dealt > 0 && hitWithSword(session, enemy, h.face, dealt, strike.finisher, keen, heavy, strike.force)) {
      landed = true;
    }
  }
  if (landed && !h.grounded) {
    h.vy = Math.min(h.vy, -AIR_HIT_LIFT);
  }
  const element = h.swordInfusion?.spell ?? null;
  session.releasedStrike = { x: h.x, y: h.y, face: h.face, kind, element, landed };
  profile.hooks?.slashed?.(kind, landed);
  emitSkillEvent({ type: "slash", strike: kind, landed, element: element?.id ?? null });
  swing.landed = landed;
  if (landed) {
    spendSwordBonuses(h);
  }
}

function beginSwing(session: Session, groundStrike: DrillStrikeId, dir: Direction, keen = false): void {
  const h = session.fighter;
  if (!h.grounded && !airSlashesLeft(session)) {
    h.swing = null;
    return;
  }
  const carry = h.dashTime > 0 && h.grounded ? DASH_CARRY : 0;
  h.face = dir || h.face;
  h.dashTime = 0;
  h.airDashActive = false;
  h.parryAge = null;
  h.warp = null;
  if (!h.grounded) {
    h.airSlashes++;
  }
  const kind = h.grounded ? groundStrike : "air";
  if (session.profile.strikes[kind].finisher) {
    sfx.swingHeavy();
  } else {
    sfx.swing();
  }
  h.swing = {
    kind,
    age: 0,
    chain: false,
    landed: false,
    keen: keen && h.grounded,
    keenNext: false,
    followUp: null,
    carry,
  };
  if (h.swing.keen) {
    sfx.chime(2);
    cue(h.x, h.y - 36, "keen");
  }
}

export function fight(session: Session, dir: Direction, dt: number): void {
  const { fighter: h, profile } = session;
  if (!h.grounded && !airSlashesLeft(session)) {
    h.attackBuffer = 0;
  }
  if (h.swing) {
    const swing = h.swing;
    const strike = profile.strikes[swing.kind];
    const next = strike.next ?? (h.grounded && swing.kind !== "air" ? "first" : null);
    const before = swing.age;
    swing.age += dt;
    if (before < strike.hit && swing.age >= strike.hit) {
      impact(session, swing);
    }
    if (swing.followUp && canInterrupt(profile, swing) && executeFollowUp(session, swing.followUp, dir)) {
      return;
    }
    if (h.attackBuffer > 0 && next && !swing.chain && swing.age >= strike.hit * 0.65) {
      const pressedAt = swing.age - (session.motion.buffer - h.attackBuffer);
      swing.chain = true;
      swing.keenNext = swing.landed && pressedAt >= strike.hit && pressedAt <= strike.hit + KEEN_WINDOW;
      h.attackBuffer = 0;
    }
    if (next && swing.chain && swing.age >= strike.duration * (strike.next ? STRIKE_CHAIN : STRIKE_RESTART)) {
      h.dashBuffer = 0;
      beginSwing(session, next, dir, swing.keenNext);
    } else if (swing.age >= strike.duration) {
      h.swing = null;
    }
    return;
  }
  if (h.attackBuffer > 0 && h.dashTime <= session.motion.dashTime - DASH_ATTACK_DELAY) {
    h.attackBuffer = 0;
    if (h.parryAge !== null && profile.parryStrike) {
      riposte(session, profile.parryStrike, dir);
    } else {
      beginSwing(session, "first", dir);
    }
  }
}

function riposte(session: Session, strike: DrillStrikeId, dir: Direction): void {
  beginSwing(session, strike, dir, true);
  const swing = session.fighter.swing;
  if (swing) {
    swing.age = Math.max(0, session.profile.strikes[swing.kind].hit - PARRY_STRIKE_LOAD);
  }
}
