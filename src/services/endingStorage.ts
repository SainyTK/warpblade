import type { EndingRecord } from "../types/ending";

const KEY = "warpblade-ending-v1";

export function loadEnding(): unknown {
  try {
    const text = localStorage.getItem(KEY);
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

export function saveEnding(record: EndingRecord): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(record));
  } catch {
    return;
  }
}
