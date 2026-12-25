import { sfx } from "../../../services/audio";

export function gunshot(pitch = 1): void {
  sfx.layer("boom", 2.4 * pitch, 0.32);
  sfx.layer("block", 0.7 * pitch, 0.55);
}

export function cannon(): void {
  sfx.layer("boom", 1.3, 0.75);
  sfx.layer("hitHeavy", 0.6, 0.7);
}

export function hammer(): void {
  sfx.layer("block", 1.6, 0.45);
}

export function loaded(hot: boolean): void {
  sfx.layer("block", hot ? 1.9 : 1.2, 0.6);
  if (hot) {
    sfx.chime(4);
  }
}
