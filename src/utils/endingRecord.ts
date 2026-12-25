import type { EndingRecord } from "../types/ending";

export function parseEnding(saved: unknown): EndingRecord | null {
  if (typeof saved !== "object" || saved === null) return null;
  const { hero, job, seconds } = saved as Partial<EndingRecord>;
  if (typeof hero !== "string" || typeof seconds !== "number") return null;
  return { hero, job: typeof job === "string" ? job : null, seconds };
}
