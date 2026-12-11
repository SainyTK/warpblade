import type { BannerPriority, BannerShowing, QueuedBanner } from "../types/banner";
import { ageBanners, bannerArrival, cutsIn, enqueueBanner } from "../utils/bannerQueue";
import { game } from "./state";

let showing: BannerShowing = { priority: "note", shown: 0 };
let waiting: QueuedBanner[] = [];

function show(text: string, seconds: number, priority: BannerPriority): void {
  game.banner = { text, time: seconds };
  showing = { priority, shown: 0 };
}

export function showBanner(text: string, seconds: number, priority: BannerPriority): void {
  const on = game.banner.time > 0;
  if (on && game.banner.text === text) {
    game.banner.time = Math.max(game.banner.time, seconds);
    return;
  }
  const arrival = bannerArrival(on ? showing : null, priority);
  if (arrival === "show") show(text, seconds, priority);
  if (arrival === "wait") waiting = enqueueBanner(waiting, { text, seconds, priority, age: 0 });
}

export function updateBanners(dt: number): void {
  game.banner.time = Math.max(0, game.banner.time - dt);
  showing.shown += dt;
  waiting = ageBanners(waiting, dt);
  const [next, ...rest] = waiting;
  if (game.banner.time > 0 && !cutsIn(showing, next)) return;
  if (!next) return;
  waiting = rest;
  show(next.text, next.seconds, next.priority);
}

export function clearBanners(): void {
  game.banner = { text: "", time: 0 };
  waiting = [];
}
