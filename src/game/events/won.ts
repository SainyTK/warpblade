import { giveBurst, giveEnergy } from "../../combat";
import { showBanner } from "../banners";
import { dropChest } from "../chests";
import { feat } from "../feat";
import { game, rng } from "../state";

const BANNER = 1.8;
const FULL = 999;

export function eventWon(text: string): void {
  showBanner(text, BANNER, "build");
  feat({ kind: "eventWon" });
}

export function spill(x: number, y: number, coins: number): void {
  for (let i = 0; i < coins; i++) {
    game.coinDrops.push({ x, y, vx: rng.range(-90, 90), vy: rng.range(-210, -100), t: 0, rest: false });
  }
}

export const leaveChest = (x: number, y: number): void => dropChest(x, y);

export function fillMeters(): void {
  giveEnergy(FULL);
  giveBurst(FULL);
}
