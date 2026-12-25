import { BIG_KILL } from "../constants/hitFeel";
import { KILL_BURST } from "../constants/kill";
import { PAL } from "../constants/palette";
import { FINALE, STAGE_WAVES } from "../constants/waves";
import { sfx } from "../services/audio";
import type { KillBlow } from "../types/body";
import type { SourceId } from "../types/build";
import type { Enemy } from "../types/enemy";
import { PK } from "../types/particle";
import { WHITE } from "../utils/color";
import { TAU } from "../utils/math";
import { isRiftGate } from "../utils/riftGate";
import { eliteLeavesChest, isAdventure, recordStageKill, stageBoss, stageHeartRate } from "./adventure";
import { dropChest } from "./build/chests";
import { dropCoins } from "./coins";
import { throwBody } from "./effects/body";
import { createKillBurst } from "./effects/killBurst";
import { endWaveOnLastKill } from "./endWave";
import { enemyCenter } from "./enemies/enemy";
import { kindOf } from "./enemies/kinds";
import { feat } from "./feat";
import { kit } from "./hero/kits";
import { noteKill } from "./multiKill";
import { resonateDeath } from "./resonance";
import { dropShards } from "./shards";
import { emitSkillEvent } from "./skills/events";
import { character, fxRng, game, lights, particles, rng } from "./state";
import { isTraining } from "./training";
import { fullStop, shake } from "./world";
import { dropXp } from "./xpOrbs";

/** MP orbs by rank; half the first numbers, so MP comes back mostly from sword hits */
const ORBS = { minion: 1, mini: 5, boss: 9 } as const;
/** heart drops: half the first numbers and chances */
const HEARTS = { big: 1, other: 0.06 } as const;

/** recent kills, each fading over time, and the game time they were last counted at */
let recent = 0;
let countedAt = 0;

/** count a kill and give the share of a full burst it gets: whole when few foes fell just now, less in a crowd */
function burstShare(): number {
  recent = recent * 0.5 ** ((game.t - countedAt) / KILL_BURST.halfLife) + 1;
  countedAt = game.t;
  return Math.max(KILL_BURST.least, Math.min(1, KILL_BURST.full / recent));
}

/** the kill light given out lately, fading over time, and the game time it was last counted at */
let lit = 0;
let litAt = 0;

/** the share of a burst's light of strength `k` that still fits under the cap, counted as given */
function lightShare(k: number): number {
  lit = lit * 0.5 ** ((game.t - litAt) / KILL_BURST.halfLife);
  litAt = game.t;
  const given = Math.min(k, Math.max(0, KILL_BURST.light - lit));
  lit += given;
  return given / k;
}

const LIMP_BLOW: KillBlow = { dir: 0, damage: 0, heavy: false, bodiesPassed: 0 };

/** elites, mini bosses and the boss of any wave but the last leave a chest */
const BOSS_CHEST_LEAST = 3;

const leavesChest = (e: Enemy): boolean =>
  (e.elite && eliteLeavesChest(e)) ||
  e.rank === "mini" ||
  (e.rank === "boss" && (isAdventure() ? e.type !== FINALE.foe : game.wave < STAGE_WAVES));

/**
 * a dark burst of smoke and motes, orbs that fly back to Kael, experience orbs and coins to pick up, a chest from an
 * elite or a boss, and the wave's end when it was the last foe
 */
export function killEnemy(e: Enemy, source?: SourceId, blow: KillBlow = LIMP_BLOW): void {
  if (e.rank === "minion" && !isRiftGate(e)) throwBody(e, blow, source);
  resonateDeath(e);
  const [x, y] = enemyCenter(e);
  const S = PAL.shadow;
  const big = e.rank !== "minion" || e.elite;
  // a crowd falling at once shares one burst's worth of light and particles
  const share = big ? 1 : burstShare();
  const many = (n: number): number => (n > 0 ? Math.max(1, Math.round(n * share)) : 0);
  game.kills++;
  recordStageKill(e);
  feat({ kind: "kill", rank: e.rank, foe: e.type, hero: character.id, source });
  if (source) emitSkillEvent({ type: "kill", foe: e, source });
  if (source) kit().onKill?.(e);
  if (source) noteKill();
  const glow = big ? 0.9 : KILL_BURST.minionGlow;
  const shine = lightShare(glow);
  if (shine > 0)
    lights.add(x, y, big ? 110 : KILL_BURST.minionReach * Math.sqrt(share), S[4], glow * shine, big ? 0.9 : 0.5);
  if (big && shine > 0) lights.add(x, y, 18, WHITE, 0.8 * shine, 0.1);
  for (let i = 0; i < (big ? KILL_BURST.motes.big : many(KILL_BURST.motes.minion)); i++) {
    const a = fxRng.range(0, TAU);
    const sp = fxRng.range(40, big ? 260 : 160);
    particles.spawn(PK.MOTE, x, y, Math.cos(a) * sp, Math.sin(a) * sp, fxRng.range(0.3, 0.7), {
      col: fxRng.pick([S[3], S[4], S[5]]),
      size: 0.8,
    });
  }
  for (let i = 0; i < (big ? KILL_BURST.smoke.big : many(KILL_BURST.smoke.minion)); i++)
    particles.spawn(
      PK.SMOKE,
      x + fxRng.range(-5, 5),
      y + fxRng.range(-5, 5),
      fxRng.range(-25, 25),
      fxRng.range(-30, 0),
      fxRng.range(0.8, 1.5),
      {
        col: S[2],
        size: fxRng.range(3, big ? 8 : 5.5),
      },
    );
  for (let i = 0; i < many(4); i++)
    particles.spawn(
      PK.STAR,
      x + fxRng.range(-8, 8),
      y + fxRng.range(-8, 8),
      fxRng.range(-30, 30),
      fxRng.range(-50, -10),
      fxRng.range(0.4, 0.9),
      {
        col: S[5],
        size: fxRng.range(0.5, 2.5),
      },
    );
  const kind = kindOf(e.type);
  const orbs = kind.orbs ?? ORBS[e.rank];
  for (let i = 0; i < orbs; i++)
    game.pickups.push({ x, y, vx: rng.range(-70, 70), vy: rng.range(-140, -60), t: 0, kind: "mp" });
  const hearts = big ? HEARTS.big : rng.chance((kind.heartChance ?? HEARTS.other) * stageHeartRate()) ? 1 : 0;
  for (let i = 0; i < hearts; i++) game.pickups.push({ x, y, vx: rng.range(-50, 50), vy: -150, t: 0, kind: "hp" });
  if (!isTraining()) {
    dropCoins(e, x, y);
    if (leavesChest(e)) dropChest(x, y, e.rank === "boss" ? BOSS_CHEST_LEAST : 1);
    dropXp(e.xp, x, y);
    dropShards(e, x, y);
  }
  if (big) {
    shake(0.5, 4);
    fullStop(e.rank === "boss" ? BIG_KILL.bossStop : BIG_KILL.stop);
    game.fx.push(createKillBurst(x, y, e.rank === "boss", S));
  }
  if (e.rank === "boss" || e === stageBoss()) sfx.bossDefeat();
  else sfx.death();
  if (!isAdventure() && !isTraining()) {
    endWaveOnLastKill();
  }
}
