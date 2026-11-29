export type BannerPriority = "note" | "build" | "threat" | "alarm" | "outcome";

export interface BannerShowing {
  priority: BannerPriority;
  shown: number;
}

export interface QueuedBanner {
  text: string;
  seconds: number;
  priority: BannerPriority;
  age: number;
}

export type BannerArrival = "show" | "wait" | "drop";
