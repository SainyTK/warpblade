import type { Depth } from "../constants/depth";

export interface Strip {
  depth: Depth;
  pixels: Uint32Array;
  rowStart: Uint32Array;
  runs: Uint16Array;
}

export interface FrontStrip {
  pixels: Uint32Array;
  cover: Uint8Array;
  rowStart: Uint32Array;
  runs: Uint16Array;
}

export interface WorldLayers {
  strips: readonly (Strip | null)[];
  front: FrontStrip | null;
  plate: Uint32Array;
  layers: Uint8Array;
}
