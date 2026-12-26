import { RED_HOUR, STILL_HOUR, WAR_BANNER } from "../../constants/riftEvents";
import type { Enemy } from "../../types/enemy";

type Mood = "red" | "still" | null;

const moods: { hour: Mood; bannerX: number | null } = { hour: null, bannerX: null };

export function setHour(hour: Mood): void {
  moods.hour = hour;
}

export function plantBanner(x: number | null): void {
  moods.bannerX = x;
}

export function clearMoods(): void {
  Object.assign(moods, { hour: null, bannerX: null });
}

export function eventPace(e: Enemy): number {
  if (moods.hour === "still") {
    return e.rank === "minion" ? STILL_HOUR.pace : STILL_HOUR.big;
  }
  return moods.hour === "red" ? RED_HOUR.pace : 1;
}

export const eventGold = (): number => (moods.hour === "red" ? RED_HOUR.gold : 1);

export const bannerShelters = (e: Enemy): boolean =>
  moods.bannerX !== null && e.rank === "minion" && Math.abs(e.x - moods.bannerX) <= WAR_BANNER.reach;
