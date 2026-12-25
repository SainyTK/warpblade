import type { FoeArtClip, FoeArtSheet } from "../foeArt";

export type MentorPose = "idle" | "talk";

export interface MentorArtSheet extends FoeArtSheet {
  clips: Readonly<Record<MentorPose, FoeArtClip>>;
  crystals: Readonly<Record<MentorPose, readonly [x: number, y: number]>>;
}
