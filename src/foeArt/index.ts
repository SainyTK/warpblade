import { kindOf } from "../game/enemies/kinds";
import type { Enemy, EnemyType } from "../types/enemy";
import type { SpriteImage } from "../types/sprite";
import { decodeSheet } from "./decode";
import type { FoeArtClip, FoeArtSheet } from "./types";

export { decodeSheet } from "./decode";
export type { FoeArtClip, FoeArtSheet } from "./types";

const atlases = import.meta.glob<string>("./assets/*/atlas.{png,webp}", {
  eager: true,
  query: "?url",
  import: "default",
});
const sheets = import.meta.glob<FoeArtSheet>("./assets/*/sheet.json", { eager: true, import: "default" });

interface LoadedArt {
  sheet: FoeArtSheet;
  frames: SpriteImage[];
}

const typeOf = (path: string): string => path.split("/")[2];
const urlOf = new Map(Object.entries(atlases).map(([path, url]) => [typeOf(path), url]));
const sheetOf = new Map(Object.entries(sheets).map(([path, sheet]) => [typeOf(path), sheet]));
const loaded = new Map<string, LoadedArt>();
const loading = new Map<string, Promise<void>>();
const HURT_CLIP = "hurt";
const DEFAULT_CLIP = "idle";
const PHASE_SUFFIX = "@2";

const disabled = (): boolean => new URLSearchParams(location.search).get("foeart") === "off";

async function decode(type: string, url: string, sheet: FoeArtSheet): Promise<void> {
  try {
    loaded.set(type, { sheet, frames: await decodeSheet(url, sheet) });
  } catch (error) {
    console.warn(`The art of ${type} could not be loaded`, error);
  }
}

function loadOne(type: string): Promise<void> {
  const known = loading.get(type);
  if (known) return known;
  const url = urlOf.get(type);
  const sheet = sheetOf.get(type);
  const next = url && sheet && !disabled() ? decode(type, url, sheet) : Promise.resolve();
  loading.set(type, next);
  return next;
}

export async function loadFoeArt(types: Iterable<EnemyType>): Promise<void> {
  await Promise.all([...new Set(types)].map(loadOne));
}

export const foeArtSettled = (type: EnemyType): boolean => !urlOf.has(type) || loaded.has(type);

function withVariant(variant: string | null, names: readonly (string | null)[]): (string | null)[] {
  if (!variant) return [...names];
  return [...names.map((name) => (name ? `${variant}/${name}` : null)), ...names];
}

function clipFor(e: Enemy, sheet: FoeArtSheet): { clip: FoeArtClip; age: number } | null {
  const hurt = e.stagger > 0 || e.stun > 0 || e.air;
  const kind = kindOf(e.type);
  const age = kind.artAge?.(e) ?? e.st;
  const state = kind.artState?.(e) ?? e.state;
  const names = withVariant(kind.artVariant?.(e) ?? null, [
    hurt ? HURT_CLIP : null,
    ...(kind.artClips?.(e) ?? []),
    e.phase > 1 ? `${state}${PHASE_SUFFIX}` : null,
    state,
    e.phase > 1 ? `${DEFAULT_CLIP}${PHASE_SUFFIX}` : null,
    DEFAULT_CLIP,
  ]);
  for (const name of names) {
    if (name && sheet.clips[name])
      return { clip: sheet.clips[name], age: name.endsWith(DEFAULT_CLIP) ? e.seed + age : age };
  }
  return null;
}

export function foeArtImage(e: Enemy): SpriteImage | null {
  const art = loaded.get(e.type);
  if (!art) {
    void loadOne(e.type);
    return null;
  }
  const chosen = clipFor(e, art.sheet);
  if (!chosen) return null;
  const { clip, age } = chosen;
  const step = Math.floor(Math.max(0, age) * clip.fps);
  const at = clip.loop ? step % clip.frames.length : Math.min(step, clip.frames.length - 1);
  const frame = art.frames[clip.frames[at]];
  if (!frame) return null;
  return kindOf(e.type).artShape?.(e, frame) ?? frame;
}
