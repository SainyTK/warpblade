import { CHEST_ROWS } from "../constants/chest";
import { CHEST_PIXEL_COLORS, CHEST_PIXELS } from "../constants/chestPixels";
import { CHEST_MOTION as M, REST } from "../constants/growth";
import { COIN_GOLD } from "../constants/palette";
import { GROUND } from "../constants/stage";
import { glow, place, sparkle } from "../engine/frame";
import { sfx } from "../services/audio";
import type { ChestReward } from "../types/build";
import { PK } from "../types/particle";
import { rollChest } from "../utils/chests";
import { clampStageX } from "./adventure";
import { eachStanding } from "./coopHooks";
import { stampArt } from "./effects/fine";
import { feat } from "./feat";
import { learnTechnique } from "./progress";
import { fxRng, game, hero, lights, particles, progress, rng } from "./state";

interface Chest {
  x: number;
  y: number;
  vy: number;
  t: number;
  bounced: boolean;
  opened: boolean;
}

let chests: Chest[] = [];
const HALF_W = Math.floor(CHEST_ROWS[0].length / 2);

export function dropChest(x: number, y: number): void {
  chests.push({ x: clampStageX(Math.round(x), HALF_W + 4), y, vy: -M.pop, t: 0, bounced: false, opened: false });
}

export function clearChests(): void {
  chests = [];
}

function grant(reward: ChestReward): void {
  if (reward.type === "technique") {
    learnTechnique(reward.id, reward.rank);
    return;
  }
  hero.hp = Math.min(progress.stats.hp, hero.hp + progress.stats.hp * REST.hp);
  hero.energy = Math.min(progress.stats.energy, hero.energy + progress.stats.energy * REST.energy);
}

function remember(reward: ChestReward): void {
  const last = progress.build.chest;
  const rewards = last !== null && last.at === game.clock ? [...last.rewards, reward] : [reward];
  progress.build = { ...progress.build, chest: { at: game.clock, rewards } };
}

function burst(c: Chest): void {
  lights.add(c.x, c.y - 6, 70, COIN_GOLD[3], 1, 0.5);
  for (let i = 0; i < 16; i++) {
    particles.spawn(
      PK.STAR,
      c.x + fxRng.range(-6, 6),
      c.y - fxRng.range(2, 9),
      fxRng.range(-30, 30),
      -fxRng.range(30, 80),
      fxRng.range(0.4, 0.8),
      { col: fxRng.pick([COIN_GOLD[3], COIN_GOLD[4]]), size: fxRng.range(1, 2.5) },
    );
  }
}

function open(c: Chest): void {
  c.opened = true;
  const reward = rollChest(progress.build, rng);
  grant(reward);
  remember(reward);
  feat({ kind: "chestOpened" });
  burst(c);
  sfx.chest();
}

const touches = (c: Chest): boolean =>
  hero.state !== "dead" && Math.abs(hero.x - c.x) <= M.reach && Math.abs(hero.y - c.y) <= M.reach * 2;

function fall(c: Chest, dt: number): void {
  if (c.y >= GROUND && c.vy >= 0) {
    return;
  }
  c.vy += M.gravity * dt;
  c.y += c.vy * dt;
  if (c.y >= GROUND) {
    c.y = GROUND;
    c.vy = c.bounced ? 0 : -c.vy * M.bounce;
    c.bounced = true;
  }
}

export function updateChests(dt: number): void {
  for (const c of chests) {
    c.t += dt;
    fall(c, dt);
    if (c.t < M.settle || c.opened || game.mode !== "play") {
      continue;
    }
    eachStanding(() => {
      if (!c.opened && game.mode === "play" && touches(c)) {
        open(c);
      }
    });
  }
  chests = chests.filter((c) => !c.opened);
}

export function drawChests(): void {
  place();
  for (const c of chests) {
    const x = Math.round(c.x);
    const top = Math.round(c.y) - CHEST_ROWS.length;
    glow(c.x, c.y - 4, 14, COIN_GOLD[3], 0.35);
    stampArt("chest", CHEST_PIXELS, x + 0.5, top + CHEST_ROWS.length / 2, CHEST_PIXEL_COLORS);
    const phase = (c.t % M.glint) / M.glint;
    if (phase < 0.18) {
      sparkle(x - HALF_W + 2 + Math.round(phase * 50), top + 3, 2, COIN_GOLD[4], COIN_GOLD[3], 0.8);
    }
  }
}
