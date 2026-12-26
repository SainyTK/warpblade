import type { EndingId, EndingRecord } from "../types/ending";

const KEYS: Readonly<Record<EndingId, string>> = {
  dawn: "warpblade-ending-v1",
  home: "warpblade-ending-home-v1",
};

export function loadEnding(id: EndingId): unknown {
  try {
    const text = localStorage.getItem(KEYS[id]);
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

export function saveEnding(id: EndingId, record: EndingRecord): void {
  try {
    localStorage.setItem(KEYS[id], JSON.stringify(record));
  } catch {
    return;
  }
}
