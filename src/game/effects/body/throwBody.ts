import { ENEMIES } from "../../../constants/enemies";
import { CONTACT_FLASH, HIT_WEIGHTS } from "../../../constants/hitFeel";
import { BODY, BODY_KNOCK } from "../../../constants/kill";
import { PAL } from "../../../constants/palette";
import { foeSprite } from "../../../scene/foeSprites";
import type { Body, BodyFeel, KillBlow } from "../../../types/body";
import type { SourceId } from "../../../types/build";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import type { SpriteImage } from "../../../types/sprite";
import { WHITE } from "../../../utils/color";
import { approach, clamp } from "../../../utils/math";
import { clampStageX } from "../../adventure";
import { enemyBox } from "../../enemies/enemy";
import { fxRng, game, hero, particles, rng } from "../../state";
import { dust, shake, surfaceBelow } from "../../world";
import { type Knocker, knockFoes, mayKnock } from "./knock";
import { drawTurnedSprite } from "./turnedSprite";

let lying: Body[] = [];

function feelOf(e: Enemy): BodyFeel {
  const { weight } = ENEMIES[e.type];
  if (e.elite || weight >= BODY.hugeFrom) return BODY.huge;
  return weight >= BODY.solidFrom ? BODY.solid : BODY.light;
}

function makeRoom(): void {
  lying = lying.filter((b) => game.t >= b.bornAt && game.t - b.bornAt < BODY.latest);
  for (const old of lying.slice(0, Math.max(0, lying.length - BODY.cap + 1))) old.dissolveNow();
}

function restingTurn(half: readonly [number, number], turn: number): number {
  const upended = half[0] > half[1] * BODY.wide;
  const quarter = Math.PI / 2;
  const away = Math.sign(turn) || 1;
  if (upended) return away * Math.max(1, Math.round(Math.abs(turn) / Math.PI)) * Math.PI;
  return away * (Math.max(0, Math.round((Math.abs(turn) - quarter) / Math.PI)) * Math.PI + quarter);
}

export function throwBody(e: Enemy, blow: KillBlow, source: SourceId | undefined): void {
  makeRoom();
  const feel = feelOf(e);
  const huge = feel === BODY.huge;
  const [left, top, right, bottom] = enemyBox(e);
  const half: readonly [number, number] = [(right - left) / 2, (bottom - top) / 2];
  const dir = blow.dir || Math.sign(e.x - hero.x) || 1;
  const force = (blow.dir ? 1 : BODY.limp) * (blow.heavy ? BODY.heavyBlow : 1);
  const vary = (): number => rng.range(1 - BODY.jitter, 1 + BODY.jitter);
  const flip = e.face < 0;
  const offset = [(left + right) / 2 - e.x, (top + bottom) / 2 - e.y] as const;
  const knocker: Knocker | null = source ? { source, blow: { ...blow, dir }, struck: new Set([e]) } : null;
  let x = e.x + offset[0];
  let y = e.y + offset[1];
  let vx = dir * feel.speed * force * vary();
  let vy = e.air && e.vy > 0 && !huge ? e.vy : Math.min(-feel.lift * force * vary(), huge ? 0 : e.vy * 0.6);
  let turn = 0;
  let spin = dir * feel.spin * vary();
  const thrownAt = game.clock;
  let age = 0;
  let settled = false;
  let fadeAt = BODY.latest - feel.fade;
  let image: SpriteImage | null = null;
  let thudded = false;

  const standing = (): number => Math.abs(Math.cos(turn)) * half[1] + Math.abs(Math.sin(turn)) * half[0];

  function thud(): void {
    if (thudded) return;
    thudded = true;
    dust(x, y + standing(), huge ? BODY.thud.dust : 3);
    if (huge) shake(BODY.thud.time, BODY.thud.amp);
  }

  function land(floor: number): void {
    y = floor - standing();
    thud();
    if (vy > BODY.settleSpeed) {
      vy *= -BODY.bounce;
      vx *= BODY.slide;
      spin *= BODY.slide;
      return;
    }
    vy = 0;
    settled = true;
    fadeAt = Math.max(feel.least, age + feel.lie);
  }

  function lie(dt: number): void {
    vx = approach(vx, 0, Math.abs(vx) * BODY.friction * dt + 20 * dt);
    const rest = restingTurn(half, turn || dir * 0.01);
    turn = approach(turn, rest, Math.max(feel.spin, 6) * dt);
    y = surfaceBelow(x, y) - standing();
  }

  function fall(dt: number): void {
    vy += BODY.gravity * dt;
    y += vy * dt;
    turn += spin * dt;
    const floor = surfaceBelow(x, y);
    if (vy > 0 && y + standing() >= floor) land(floor);
  }

  function smoulder(): void {
    for (let i = 0; i < BODY.motes; i++)
      particles.spawn(
        PK.MOTE,
        x + fxRng.range(-half[0], half[0]),
        y + fxRng.range(-half[1], half[1]) * 0.6,
        fxRng.range(-12, 12),
        fxRng.range(-46, -16),
        fxRng.range(0.3, 0.6),
        { col: PAL.shadow[4], size: 0.8 },
      );
  }

  const body: Body = {
    bornAt: game.t,
    dissolveNow() {
      fadeAt = Math.min(fadeAt, age);
    },
    update(dt) {
      const fading = age >= fadeAt;
      age += dt;
      x = clampStageX(x + vx * dt, BODY.edge);
      if (settled) lie(dt);
      else fall(dt);
      if (!fading && age >= fadeAt) smoulder();
      if (knocker && mayKnock(knocker, vx)) {
        const reach = BODY_KNOCK.reach;
        const box = [x - half[0] * reach, y - half[1] * reach, x + half[0] * reach, y + half[1] * reach] as const;
        if (knockFoes(knocker, box, vx) > 0) vx *= BODY_KNOCK.keep;
      }
      return age < fadeAt + feel.fade;
    },
    drawBack() {
      image ??= foeSprite(e);
      const struck = game.clock - thrownAt < CONTACT_FLASH.seconds;
      const pivot = [image.ox + (flip ? -offset[0] : offset[0]) * image.res, image.oy + offset[1] * image.res] as const;
      drawTurnedSprite(image, pivot, x, y, {
        angle: turn,
        flip,
        tint: struck ? WHITE : PAL.shadow[1],
        tintAmount: struck ? HIT_WEIGHTS.heavy.flash : BODY.dark * clamp(age / BODY.darkIn),
        gone: clamp((age - fadeAt) / feel.fade),
        ember: PAL.shadow[4],
      });
    },
    draw() {},
  };
  lying.push(body);
  game.fx.push(body);
}
