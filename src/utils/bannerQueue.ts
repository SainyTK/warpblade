import { BANNER_QUEUE, BANNER_RANK } from "../constants/banner";
import type { BannerArrival, BannerPriority, BannerShowing, QueuedBanner } from "../types/banner";

export function bannerArrival(showing: BannerShowing | null, priority: BannerPriority): BannerArrival {
  if (!showing) return "show";
  const rank = BANNER_RANK[priority];
  const current = BANNER_RANK[showing.priority];
  if (rank > current) return "show";
  if (priority === "note") return showing.priority === "note" ? "show" : "drop";
  if (rank === current && showing.shown >= BANNER_QUEUE.replaceAfterSeconds) return "show";
  return "wait";
}

export function cutsIn(showing: BannerShowing, waiting: QueuedBanner | undefined): boolean {
  if (!waiting || BANNER_RANK[waiting.priority] < BANNER_RANK[BANNER_QUEUE.cutsInFrom]) return false;
  return bannerArrival(showing, waiting.priority) === "show";
}

export function enqueueBanner(waiting: readonly QueuedBanner[], banner: QueuedBanner): QueuedBanner[] {
  if (waiting.some((queued) => queued.text === banner.text)) return [...waiting];
  return [...waiting, banner]
    .sort((a, b) => BANNER_RANK[b.priority] - BANNER_RANK[a.priority])
    .slice(0, BANNER_QUEUE.size);
}

export const ageBanners = (waiting: readonly QueuedBanner[], dt: number): QueuedBanner[] =>
  waiting
    .map((queued) => ({ ...queued, age: queued.age + dt }))
    .filter((queued) => queued.age <= BANNER_QUEUE.maxAgeSeconds);
