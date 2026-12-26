import { GROUND } from "../../../constants/stage";
import { disc, glow, place } from "../../../engine/frame";
import { asFoe } from "../../../game/foeFx";
import { fxRng, game, particles } from "../../../game/state";
import type { Effect } from "../../../types/effect";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import { grain } from "../../../utils/grain";
import { clamp, lerp } from "../../../utils/math";
import { BONE_RAMP, GRAVE_RAMP } from "../colors";
import { type Bead, drawBeads } from "./beads";

export interface BoneTree {
  x: number;
  burstsIn: number | null;
}

const INK = 0x0c0814;
const TALL = 50;
const GROW = 0.18;
const TRUNK = { beads: 15, foot: 5.4, top: 2.9, waist: 0.72 } as const;
const ROOTS = [-7, 7] as const;
const BRANCH = { beads: 9, thick: 2.4, thin: 1.3, lift: 9, droop: 2.3 } as const;
const BRANCHES = [
  { from: 0.5, side: -1, reach: 18 },
  { from: 0.64, side: 1, reach: 20 },
  { from: 0.82, side: -1, reach: 15 },
  { from: 0.94, side: 1, reach: 13 },
] as const;
const FRUIT = 3.1;
const CHIPS = 14;
const LIT = BONE_RAMP[3];
const [, , GLOW, PALE] = GRAVE_RAMP;

const over = (e: Enemy): boolean => e.hp <= 0 || e.stun > 0 || e.duel.broken > 0;

function shatter(x: number): void {
  for (let i = 0; i < CHIPS; i++) {
    const y = GROUND - fxRng.range(4, TALL);
    particles.spawn(PK.SHARD, x, y, fxRng.range(-150, 150), -fxRng.range(20, 170), 0.6, { col: LIT, size: 1.6 });
  }
}

const swayAt = (u: number, sway: number): number => sway * u * u;

function trunkBeads(x: number, tall: number, sway: number): Bead[] {
  const trunk = Array.from({ length: TRUNK.beads }, (_, i): Bead => {
    const u = i / (TRUNK.beads - 1);
    const wide = lerp(TRUNK.foot, TRUNK.top, u) * (i % 2 ? TRUNK.waist : 1);
    return { x: x + swayAt(u, sway), y: GROUND - 2 - (tall - 4) * u, r: wide };
  });
  const roots = ROOTS.flatMap((side): Bead[] => [
    { x: x + side * 0.55, y: GROUND - 4, r: 2.8 },
    { x: x + side, y: GROUND - 1.5, r: 2.4 },
  ]);
  return [...roots, ...trunk];
}

function branchBeads(x: number, tall: number, sway: number, i: number): Bead[] {
  const { from, side, reach } = BRANCHES[i];
  return Array.from({ length: BRANCH.beads }, (_, step): Bead => {
    const u = (step + 1) / BRANCH.beads;
    const lift = Math.sin(u * BRANCH.droop) * BRANCH.lift;
    const knuckle = step % 3 === 0 ? 1.2 : 1;
    return {
      x: x + swayAt(from, sway) + side * reach * u,
      y: GROUND - tall * from - lift,
      r: lerp(BRANCH.thick, BRANCH.thin, u) * knuckle,
    };
  });
}

function drawFruit({ x, y }: Bead, k: number, beat: number): void {
  const at = y + 4;
  disc(x, at, FRUIT + 0.8, INK, k);
  disc(x, at, FRUIT, PALE, k);
  disc(x, at + 2.2, FRUIT * 0.6, PALE, k);
  disc(x - 1.2, at + 0.2, 0.9, INK, k);
  disc(x + 1.3, at + 0.2, 0.9, INK, k);
  glow(x, at, 8, GLOW, 0.3 * beat * k);
}

function drawTree(x: number, k: number, sway: number): void {
  const branches = BRANCHES.map((_, i) => branchBeads(x, TALL * k, sway, i));
  drawBeads([...branches.flat(), ...trunkBeads(x, TALL * k, sway)]);
  branches.forEach((beads, i) => {
    drawFruit(beads[beads.length - 1], k, 0.7 + 0.3 * Math.sin(game.t * 5 + i + grain(i, 3) * 6));
  });
}

function createTree(e: Enemy, tree: BoneTree, risesAt: number): Effect {
  let t = 0;
  return {
    update(dt) {
      t += dt;
      if (tree.burstsIn !== null) {
        tree.burstsIn -= dt;
      }
      const bursts = tree.burstsIn !== null && tree.burstsIn <= 0;
      if (over(e) || bursts) {
        shatter(tree.x);
        return false;
      }
      return true;
    },
    draw() {
      const k = clamp((t - risesAt) / GROW);
      if (k <= 0) {
        return;
      }
      const calling = tree.burstsIn !== null;
      const sway = calling ? Math.sin(t * 60) * 1.4 : Math.sin(t * 2 + tree.x);
      place();
      drawTree(tree.x, k, sway);
      glow(tree.x, GROUND - TALL * 0.6, 26, GLOW, calling ? 0.5 : 0.18);
    },
  };
}

export function plantTree(e: Enemy, x: number, risesAt: number): BoneTree {
  const tree: BoneTree = { x, burstsIn: null };
  asFoe(() => game.fx.push(createTree(e, tree, risesAt)), e, "red");
  return tree;
}
