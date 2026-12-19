import { kindOf } from "../game/enemies/kinds";
import type { Enemy, EnemyType } from "../types/enemy";
import type { SpriteImage } from "../types/sprite";
import { decodeSheet } from "./decode";
import type { FoeArtClip, FoeArtSheet } from "./types";

export { decodeSheet } from "./decode";
export type { FoeArtClip, FoeArtSheet } from "./types";

const atlases = import.meta.glob<string>("./assets/*/atlas.png", { eager: true, query: "?url", import: "default" });
const sheets = import.meta.glob<FoeArtSheet>("./assets/*/sheet.json", { eager: true, import: "default" });

interface LoadedArt {
  sheet: FoeArtSheet;
  frames: SpriteImage[];
}

const loaded = new Map<string, LoadedArt>();
const HURT_CLIP = "hurt";
const DEFAULT_CLIP = "idle";
const PHASE_SUFFIX = "@2";

const disabled = (): boolean => new URLSearchParams(location.search).get("foeart") === "off";

export async function preloadFoeArt(): Promise<void> {
  if (disabled()) return;
  await Promise.all(
    Object.entries(sheets).map(async ([path, sheet]) => {
      const type = path.split("/")[2];
      const atlas = atlases[`./assets/${type}/atlas.png`];
      if (!atlas) return;
      try {
        loaded.set(type, { sheet, frames: await decodeSheet(atlas, sheet) });
      } catch {
        loaded.delete(type);
      }
    }),
  );
}

export const hasFoeArt = (type: EnemyType): boolean => loaded.has(type);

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
  if (!art) return null;
  const chosen = clipFor(e, art.sheet);
  if (!chosen) return null;
  const { clip, age } = chosen;
  const step = Math.floor(Math.max(0, age) * clip.fps);
  const at = clip.loop ? step % clip.frames.length : Math.min(step, clip.frames.length - 1);
  const frame = art.frames[clip.frames[at]];
  if (!frame) return null;
  return kindOf(e.type).artShape?.(e, frame) ?? frame;
}
