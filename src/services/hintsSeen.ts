const KEY = "warpblade-hints-v2";
const OLD_KEY = "warpblade-hints-v1";
const SEEN_BEFORE = 99;

function readJson(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function oldSeen(): Record<string, number> {
  const saved = readJson(OLD_KEY);
  const ids = Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string") : [];
  return Object.fromEntries(ids.map((id) => [id, SEEN_BEFORE]));
}

export function loadHintsSeen(): Record<string, number> {
  const saved = readJson(KEY);
  if (typeof saved !== "object" || saved === null || Array.isArray(saved)) {
    return oldSeen();
  }
  return Object.fromEntries(
    Object.entries(saved).filter((entry): entry is [string, number] => typeof entry[1] === "number"),
  );
}

export function saveHintsSeen(seen: Readonly<Record<string, number>>): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(seen));
  } catch {
    return;
  }
}
