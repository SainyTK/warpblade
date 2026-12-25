import { hero } from "../game/state";
import { dust, shake } from "../game/world";
import { sfx } from "../services/audio";
import type { MoveCue, MoveRun } from "../types/moves";
import type { ArcCue, BookCue, VfxRamp } from "../types/stageView";
import { vfx } from "../vfx";
import { form } from "./form";
import { bodyView } from "./view";

const CHEST = 17;
const GHOST_SECONDS = 0.22;

type ArcLook = Pick<ArcCue, "radius" | "from" | "to" | "width"> & {
  /** art pixels ahead of the hero and above the floor; left out, the chest */
  ahead?: number;
  up?: number;
  squash?: number;
  life?: number;
  ramp?: VfxRamp;
  layer?: ArcCue["layer"];
};

/** the sweep of a blade around the hero */
export function slash(look: ArcLook): void {
  const { ahead = 2, up = CHEST, ramp = form().look.ramp, ...arc } = look;
  vfx({ kind: "arc", x: hero.x + ahead * hero.face, y: hero.y - up, face: hero.face, ramp, ...arc });
}

export const slashAt = (at: number, look: ArcLook): MoveCue => ({ at, play: () => slash(look) });

type BookLook = Pick<BookCue, "book" | "size"> & {
  ahead?: number;
  up?: number;
  angle?: number;
  stretch?: number;
  life?: number;
  ramp?: VfxRamp;
  layer?: BookCue["layer"];
  vx?: number;
  vy?: number;
};

/** a painted effect placed from the hero */
export function book(look: BookLook): void {
  const { ahead = 0, up = CHEST, ramp = form().look.ramp, ...rest } = look;
  vfx({ kind: "book", x: hero.x + ahead * hero.face, y: hero.y - up, face: hero.face, ramp, ...rest });
}

export const bookAt = (at: number, look: BookLook): MoveCue => ({ at, play: () => book(look) });

/** a copy of the hero's drawing left behind */
export function ghost(life = GHOST_SECONDS): void {
  vfx({ kind: "ghost", sprite: bodyView(), life, color: form().look.ramp[2] });
}

export const ghostAt = (...times: readonly number[]): MoveCue[] => times.map((at) => ({ at, play: () => ghost() }));

export const dustAt = (at: number, count = 4, ahead = 0): MoveCue => ({
  at,
  play: () => dust(hero.x + ahead * hero.face, hero.y, count, -hero.face),
});

export const shakeAt = (at: number, time: number, amp: number): MoveCue => ({ at, play: () => shake(time, amp) });

export const soundAt = (at: number, play: () => void): MoveCue => ({ at, play });

export const doAt = (at: number, play: (run: MoveRun) => void): MoveCue => ({ at, play });

/** a heavy landing: a wave of dust and stone along the floor, both ways */
export function slam(x: number, y: number, size: number, ramp: VfxRamp = form().look.ramp): void {
  vfx({ kind: "book", book: "groundWave", x, y, ramp, size, life: 0.32 });
  vfx({ kind: "ring", x, y, ramp, radius: size * 0.7, life: 0.3, bend: 0.6 });
  dust(x, y, 8);
  shake(0.2, 2.6);
  sfx.boom();
}
