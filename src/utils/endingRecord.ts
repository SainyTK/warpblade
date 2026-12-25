import type { EndingRecord } from "../types/ending";
import { BASE_FORM } from "./forms";

export function parseEnding(saved: unknown): EndingRecord | null {
  if (typeof saved !== "object" || saved === null) return null;
  const { hero, form, seconds } = saved as Partial<EndingRecord>;
  if (typeof hero !== "string" || typeof seconds !== "number") return null;
  return { hero, form: typeof form === "string" ? form : BASE_FORM, seconds };
}
