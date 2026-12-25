import { STAGGER } from "../constants/combat";
import { FEEDBACK_EDGE, HP_BAR, MOTE_COLORS, STUN_STAR, STUN_STAR_DIM } from "../constants/effectColors";
import { HERO_CANVAS } from "../constants/hero";
import {
  BIG_FOE_HIT,
  CONTACT_FLASH,
  FROZEN_TINT_BY_RANK,
  GHOST,
  HERO_STRUCK,
  HIT_WEIGHTS,
  REDUCED_SQUASH,
  SQUASH_BY_RANK,
} from "../constants/hitFeel";
import { COIN_GOLD, ENEMY_COLORS, PAL } from "../constants/palette";
import { MOTE_DRAW_SHIFT, MOTE_PIXELS } from "../constants/pickupPixels";
import { RIFT_GATE } from "../constants/riftGate";
import { ULT_LEVELS } from "../constants/ultimate";
import { drillView, usesDrill } from "../drill";
import { ellipseRing, fleck, glow, glowLine, hairline, place, px, viewX } from "../engine/frame";
import { blit, blitRing, detailCanvas } from "../engine/sprite";
import { bossCharging, miniLight } from "../game/bossFight";
import { fineRing, stampArt } from "../game/effects/fine";
import { enemyBox, enemyCenter } from "../game/enemies/enemy";
import { kindOf } from "../game/enemies/kinds";
import { shownKit } from "../game/hero/kits";
import { drawHeroSprite } from "../game/hero/look";
import { skin } from "../game/hero/skin";
import { canAffordUlt } from "../game/hero/ultimate";
import { game, hero } from "../game/state";
import { fieldPace } from "../game/timeFields";
import { REDUCED_MOTION } from "../game/world";
import type { Enemy } from "../types/enemy";
import type { SpriteImage } from "../types/sprite";
import { hex, mix, WHITE } from "../utils/color";
import { clamp, TAU } from "../utils/math";
import { bladeAngle } from "../utils/poseFrame";
import { isRiftGate } from "../utils/riftGate";
import { keepBodyColors } from "./calmLayer";
import { drawEliteGlow, drawEliteRing, miniRingWidth, ringRamp } from "./drawElite";
import { foeAway, foeBlow, foeDrawX, foeWinding } from "./foePlace";
import { foeSprite } from "./foeSprites";
import { drawHeroRim } from "./heroRim";

const heroSprite = detailCanvas(HERO_CANVAS.w, HERO_CANVAS.h, HERO_CANVAS.ox, HERO_CANVAS.oy);
/** the minion HP bar: its width in art pixels, and how far the lit top row of the fill leans toward white */
const BAR_WIDTH = 14;
const BAR_SHINE = 0.4;
/** the stun stars' orbit over a foe's head, and the arms of a star on the near side */
const STUN_ORBIT = { rx: 6, ry: 1.5, speed: 7 } as const;
const STAR_ARMS = [
  [0.75, 0],
  [-0.75, 0],
  [0, 0.75],
  [0, -0.75],
] as const;
const STRUCK_COLOR = hex(HERO_STRUCK.color);
let edgesLeft = 0;
/** ring colors for ultimate levels 3 and 4; levels 1 and 2 take the hero's own light */
const HIGH_LEVEL_COLORS = [hex("#ffe26b"), hex("#ff7ae0")];
const levelColor = (i: number) => (i < 2 ? skin.ramp[3 + i] : HIGH_LEVEL_COLORS[i - 2]);

/** a small HP bar over minions, gold for an elite; bosses use the bar at the bottom of the screen */
function drawMinionBar(e: Enemy): void {
  if (e.rank !== "minion" || e.hp >= e.max) return;
  const [cx] = enemyCenter(e);
  const width = isRiftGate(e) ? RIFT_GATE.barWidth : BAR_WIDTH;
  const bx = Math.round(cx - width / 2);
  const by = Math.round(enemyBox(e)[1] - 4);
  const fill = e.elite ? COIN_GOLD[3] : PAL.shadow[4];
  const shine = mix(fill, WHITE, BAR_SHINE);
  // two image pixel rows of fill, lit along the top, with a bright notch where the HP ends and a dark line under it
  const cells = width * 2;
  const filled = Math.max(1, Math.round(cells * (e.hp / e.max)));
  for (let i = 0; i < cells; i++) {
    const x = bx + i / 2;
    const tip = i === filled - 1;
    fleck(x, by, tip ? WHITE : i < filled ? shine : HP_BAR.empty);
    fleck(x, by + 0.5, tip ? shine : i < filled ? fill : HP_BAR.empty);
    fleck(x, by + 1, HP_BAR.edge);
  }
  for (const x of [bx - 0.5, bx + width]) {
    fleck(x, by, HP_BAR.edge);
    fleck(x, by + 0.5, HP_BAR.edge);
  }
}

const contactSince = new WeakMap<Enemy, number>();

function atContact(e: Enemy, blow: number): boolean {
  if (blow <= CONTACT_FLASH.until) {
    contactSince.delete(e);
    return false;
  }
  const since = contactSince.get(e) ?? game.clock;
  contactSince.set(e, since);
  return game.clock - since < CONTACT_FLASH.seconds;
}

function struckFlash(e: Enemy, blow: number): number {
  const cooling = Math.min(1, blow / CONTACT_FLASH.until);
  const amount = atContact(e, blow) ? HIT_WEIGHTS[e.struck].flash : CONTACT_FLASH.after * cooling * cooling;
  if (e.rank === "minion") return amount;
  const loud = e.struck === "heavy" || e.struck === "crit";
  return Math.min(amount, loud ? BIG_FOE_HIT.heavyFlash : BIG_FOE_HIT.flash);
}

function drawContactEdge(e: Enemy, s: SpriteImage, x: number): void {
  if (e.rank === "minion" && atContact(e, foeBlow(e)) && edgesLeft-- > 0)
    blitRing(s, x, e.y, e.face < 0, 1, () => FEEDBACK_EDGE);
}

function drawFlashRim(e: Enemy, s: SpriteImage, x: number): void {
  if (e.rank === "minion" || e.flash <= 0) return;
  blitRing(s, x, e.y, e.face < 0, s.res, () => WHITE);
}

/** a foe inside a field that slows it is rimmed in teal */
function timeTint(e: Enemy): { tint: number; amount: number } {
  const [cx, cy] = enemyCenter(e);
  return fieldPace(cx, cy, e.rank) < 1 ? { tint: PAL.hour[4], amount: 0.25 } : { tint: 0, amount: 0 };
}

/** two stars circling over a tripped or downed foe: a four point star on the near side of the orbit, a dim speck on the far side */
function drawStun(e: Enemy): void {
  if (e.stun <= 0 && !e.air) return;
  const [cx] = enemyCenter(e);
  const top = enemyBox(e)[1] - 3;
  const bright = e.air ? PAL.crystal[4] : STUN_STAR;
  const dim = e.air ? PAL.crystal[2] : STUN_STAR_DIM;
  for (let i = 0; i < 2; i++) {
    const g = game.t * STUN_ORBIT.speed + i * Math.PI;
    const x = cx + Math.cos(g) * STUN_ORBIT.rx;
    const y = top + Math.sin(g) * STUN_ORBIT.ry;
    if (Math.sin(g) < -0.2) {
      fleck(x + 0.25, y + 0.25, dim);
      continue;
    }
    px(x - 0.5, y - 0.5, bright);
    fleck(x, y, WHITE);
    for (const [ax, ay] of STAR_ARMS) fleck(x + ax - (ax < 0 ? 0.25 : 0), y + ay - (ay < 0 ? 0.25 : 0), bright);
  }
}

export function drawEnemies(): void {
  edgesLeft = CONTACT_FLASH.rings;
  for (const e of game.enemies) {
    const kind = kindOf(e.type);
    const s = foeSprite(e);
    const winding = foeWinding(e);
    const away = foeAway(e);
    const struckFeel = HIT_WEIGHTS[e.struck];
    const blow = foeBlow(e);
    const squash = struckFeel.squash * SQUASH_BY_RANK[e.rank] * blow * blow * (REDUCED_MOTION ? REDUCED_SQUASH : 1);
    // a staggered foe tips back from the blow and rights itself as the stagger runs out
    const down = e.stun > 0 && !e.air && e.rank === "minion" && !kind.flies;
    const lean = down
      ? away * STAGGER.downLean * clamp(e.stun / STAGGER.leanEase)
      : e.air || e.stun > 0
        ? 0
        : away * STAGGER.lean * clamp(e.stagger / STAGGER.leanEase);
    const at = foeDrawX(e);
    const time = timeTint(e);
    const frozen = FROZEN_TINT_BY_RANK[e.rank];
    const tint =
      e.flash > 0
        ? WHITE
        : e.frozen > 0
          ? PAL.ice[frozen.shade]
          : time.amount
            ? time.tint
            : e.chill > 0
              ? PAL.ice[3]
              : 0;
    const struck = struckFlash(e, blow);
    const tintAmount =
      e.flash > 0 ? struck : e.frozen > 0 ? frozen.amount : time.amount ? time.amount : e.chill > 0 ? 0.3 : 0;
    const light = miniLight(e);
    const charge = bossCharging(e);
    if (light !== null) drawEliteRing(e, s, at, ringRamp(light), miniRingWidth(charge));
    else if (e.elite) drawEliteRing(e, s, at);
    const own = tint ? null : kind.tint?.(e);
    blit(s, at, e.y, e.face < 0, {
      tint: own ? own.color : tint,
      tintAmount: own ? own.amount : tintAmount,
      lean,
      squash,
    });
    drawFlashRim(e, s, at);
    drawContactEdge(e, s, at);
    keepBodyColors(s, at, e.y, e.face < 0);
    place();
    const [cx, cy] = enemyCenter(e);
    glow(
      cx,
      cy,
      kind.glowRadius?.(e) ?? kind.glow.radius,
      kind.glowColor?.(e) ?? kind.glow.color,
      winding ? 0.5 : 0.22,
    );
    if (light !== null) drawEliteGlow(e, light, charge);
    else if (e.elite) drawEliteGlow(e);
    if (winding) glow(cx + e.face * 3, cy + kind.glow.eyeY, 8, ENEMY_COLORS.eyeGlow, 0.6);
    drawMinionBar(e);
    drawStun(e);
  }
}

/** the ultimate gathering: a floor ring per level reached, motes drawn in, and pips for the levels the MP can pay for */
function drawChargeRing(): void {
  place();
  const level = hero.chargeLevel;
  for (let i = 0; i < level; i++) {
    const r = 10 + i * 6 + Math.sin(game.t * 8 + i) * 0.8;
    // the far side of each ring is a thin line, the near side a full one with a white seam inside it
    fineRing(hero.x, hero.y, r, r * 0.28, levelColor(i), 0.8, -1);
    ellipseRing(hero.x, hero.y, r, r * 0.28, levelColor(i), 0.9, 1);
    fineRing(hero.x, hero.y, r - 1, (r - 1) * 0.28, WHITE, 0.5, 1);
  }
  const c = levelColor(level - 1);
  glow(hero.x, hero.y - 18, 18 + level * 8, c, 0.25 + level * 0.08);
  for (let i = 0; i < 8; i++) {
    const g = game.t * 3 + (i * TAU) / 8;
    const d = 22 - ((game.t * 40 + i * 5) % 18);
    const mx = Math.cos(g);
    const my = Math.sin(g) * 0.7;
    // each mote is a point of light with a tail trailing outward as it is drawn in
    hairline(hero.x + mx * (d + 4), hero.y - 18 + my * (d + 4), hero.x + mx * d, hero.y - 18 + my * d, c, (u) => u);
    fleck(hero.x + mx * d, hero.y - 18 + my * d, WHITE);
  }
  for (let i = 0; i < ULT_LEVELS.length; i++) {
    const x = hero.x - 6 + i * 4;
    const y = hero.y - 40;
    const lit = i < level;
    const open = canAffordUlt(i + 1);
    px(x, y, lit ? levelColor(i) : open ? PAL.shadow[3] : HP_BAR.edge);
    px(x + 1, y, lit ? levelColor(i) : open ? PAL.shadow[3] : HP_BAR.edge);
    px(x, y + 1, lit ? WHITE : open ? PAL.shadow[2] : HP_BAR.edge);
    px(x + 1, y + 1, lit ? WHITE : open ? PAL.shadow[2] : HP_BAR.edge);
  }
}

export function drawHeroLayer(): void {
  const h = hero;
  for (const g of game.ghosts) {
    const k = g.life / g.max;
    blit(g.s, g.x, g.y, g.flip, { alpha: k * GHOST.alpha, tint: skin.ramp[3], tintAmount: GHOST.tint, soft: true });
    place();
    glow(g.x, g.y - 18, 14, skin.glow, 0.12 * k);
  }
  if (h.state === "charge") drawChargeRing();
  const drill = usesDrill() ? drillView() : undefined;
  if (drill) {
    drill.drawBack(viewX());
  } else {
    shownKit().drawBack?.();
  }
  const flare = clamp((Math.abs(h.vx) / 115) * 3, 0, 3) + (h.ground ? 0 : 1.5);
  h.hand = drawHeroSprite(heroSprite, h.pose, flare);
  const blink =
    h.inv > 0 &&
    h.state !== "warpStrike" &&
    h.state !== "ultimate" &&
    h.state !== "dead" &&
    Math.floor(game.t * 20) % 2 === 0;
  const struck = h.state === "hurt" && h.st < 0.06;
  const shown = shownKit().heroAlpha?.() ?? 1;
  drawHeroRim(heroSprite, shown, struck);
  if (shown > 0)
    blit(heroSprite, h.x, h.y, h.face < 0, {
      alpha: shown,
      tint: STRUCK_COLOR,
      tintAmount: struck ? HERO_STRUCK.amount : 0,
    });
  if (blink && shown > 0) blitRing(heroSprite, h.x, h.y, h.face < 0, 1, () => PAL.crystal[4]);
  if (shown > 0) keepBodyColors(heroSprite, h.x, h.y, h.face < 0);
  // the blade gives off a faint light in the hero's colour, brighter mid-swing
  place(h.x, h.y, h.face < 0);
  if (h.hasSword) {
    const [hx, hy] = h.hand;
    const angle = bladeAngle(h.pose);
    const ca = Math.cos(angle);
    const sn = Math.sin(angle);
    const reach = skin.blade.reach;
    const k = h.state === "move" || h.state === "warpStrike" || h.state === "charge" ? 0.3 : 0.12;
    glowLine(hx + ca * 3, hy + sn * 3, hx + ca * (reach - 1), hy + sn * (reach - 1), 6, skin.glow, k);
  }
  if (drill) {
    drill.drawFront(heroSprite, h.pose, h.hand, skin.blade.reach, viewX());
  }
  shownKit().draw?.();
}

export function drawPickups(): void {
  place();
  for (const o of game.pickups) {
    const rp = o.kind === "mp" ? PAL.crystal : PAL.heal;
    const twinkle = Math.sin(game.t * 20 + o.x) > 0;
    const x = o.x + MOTE_DRAW_SHIFT;
    const y = o.y + MOTE_DRAW_SHIFT;
    hairline(x - o.vx * 0.05, y - o.vy * 0.05, x, y, rp[2], (u) => u);
    stampArt(`mote_${o.kind}${twinkle ? "_lit" : ""}`, MOTE_PIXELS, x, y, MOTE_COLORS[o.kind][twinkle ? 1 : 0]);
    glow(x, y, 8, rp[3], 0.45);
  }
}
