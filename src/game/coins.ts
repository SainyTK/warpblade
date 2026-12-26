import { LODESTONE_BONUS } from "../constants/armoryTuning";
import { COIN_BONUS, COIN_DROP, COIN_MOTION as M } from "../constants/coins";
import { COIN_GOLD } from "../constants/palette";
import { COIN_TURNS, LYING_PICKUP_LIFT } from "../constants/pickupPixels";
import { ELITE_COINS } from "../constants/waves";
import { sfx } from "../services/audio";
import { addCoins, hasGear, runRates } from "../store/meta";
import type { Enemy } from "../types/enemy";
import type { Coin } from "../types/game";
import { PK } from "../types/particle";
import { coinDrop, coinShare } from "../utils/coins";
import { lerp } from "../utils/math";
import { clampStageX, stageCoinRate } from "./adventure";
import { coop } from "./coopHooks";
import { eventGold } from "./events/moods";
import { feat } from "./feat";
import { game, hero, particles, rng } from "./state";
import { spriteTouchesHero, surfaceBelow } from "./world";

/** what a foe's coins come to before the bonus: a minion's share of the wave's coins, an elite's multiple, a boss's all */
function coinBase(e: Enemy): number {
  const base = COIN_DROP[e.type];
  if (e.elite) return base * ELITE_COINS;
  return e.rank === "minion" ? base * coinShare(game.wave) : base;
}

/** a slain foe's coins burst out of it */
export function dropCoins(e: Enemy, x: number, y: number): void {
  const bonus = COIN_BONUS + (hasGear("lodestone") ? LODESTONE_BONUS : 0);
  const n = coinDrop(coinBase(e) * stageCoinRate() * eventGold() * runRates().gold, bonus, rng.next());
  for (let i = 0; i < n; i++)
    game.coinDrops.push({ x, y, vx: rng.range(-60, 60), vy: rng.range(-170, -90), t: 0, rest: false });
}

type Loose = Pick<Coin, "x" | "y" | "vx" | "vy" | "rest" | "t">;
type Flying = Pick<Coin, "x" | "y" | "vx" | "vy"> & Partial<Pick<Coin, "rest">>;
type FallMotion = Readonly<Record<"gravity" | "bounce", number>>;
type PullMotion = Readonly<Record<"near" | "nearPull" | "pull", number>>;
type HomeMotion = Readonly<Record<"pullStart" | "pullAccel" | "pullSpeed" | "steer", number>>;

export const pulled = (c: Loose, d: number, m: PullMotion): boolean => c.t >= (d <= m.near ? m.nearPull : m.pull);

export function fall(c: Loose, dt: number, m: FallMotion = M): void {
  if (c.rest) return;
  c.vy += m.gravity * dt;
  c.x = clampStageX(c.x + c.vx * dt, 4);
  c.y += c.vy * dt;
  const floor = surfaceBelow(c.x, c.y - c.vy * dt) - 1;
  if (c.vy > 0 && c.y >= floor) {
    c.y = floor;
    c.vy *= -m.bounce;
    c.vx *= 0.6;
    if (Math.abs(c.vy) < 25) Object.assign(c, { vy: 0, vx: 0, rest: true });
  }
}

export function home(c: Flying, dx: number, dy: number, d: number, dt: number, m: HomeMotion = M): void {
  c.rest = false;
  const was = Math.hypot(c.vx, c.vy) || 1;
  const along = (c.vx * dx + c.vy * dy) / d;
  const speed = Math.min(m.pullSpeed, Math.max(m.pullStart, along) + m.pullAccel * dt);
  const turn = 1 - Math.exp(-m.steer * dt);
  const ux = lerp(c.vx / was, dx / d, turn);
  const uy = lerp(c.vy / was, dy / d, turn);
  const length = Math.hypot(ux, uy) || 1;
  c.vx = (ux / length) * speed;
  c.vy = (uy / length) * speed;
  const step = Math.min(1, d / Math.max(1, Math.hypot(c.vx, c.vy) * dt));
  c.x += c.vx * dt * step;
  c.y += c.vy * dt * step;
}

/** coins fall and bounce, Kael picks them up by touch, and after a moment the rest fly to him */
export function updateCoins(dt: number): void {
  const room = coop();
  const magnet = hasGear("lodestone");
  for (const c of game.coinDrops) {
    room?.nearest(c.x, c.y);
    c.t += dt;
    const dx = hero.x - c.x;
    const dy = hero.y - 18 - c.y;
    const d = Math.hypot(dx, dy) || 1;
    const drawn = magnet ? c.t >= M.magnetPull : pulled(c, d, M);
    if (drawn && hero.state !== "dead") home(c, dx, dy, d, dt);
    else fall(c, dt);
    const touched = spriteTouchesHero(c.x, c.y - LYING_PICKUP_LIFT, COIN_TURNS[0]);
    if ((!touched && d > M.reach) || hero.state === "dead") continue;
    c.done = true;
    game.coins++;
    particles.spawn(PK.STAR, c.x, c.y, 0, -12, 0.3, { col: COIN_GOLD[3], size: 2 });
    sfx.coin();
  }
  game.coinDrops = game.coinDrops.filter((c) => !c.done);
}

/** add the run's coins to the bank, with any still on the floor, so none is lost when a run ends */
export function bankCoins(): number {
  const earned = game.coins + game.coinDrops.length;
  addCoins(earned);
  feat({ kind: "banked", coins: earned });
  game.coins = 0;
  game.coinDrops = [];
  return earned;
}
