import type { StageId } from "../types/campaign";

export const ENDING_STAGE: StageId = "citadel";
export const ENDING_PLACE: StageId = "prologue";

export const endingLines = (hero: string): readonly string[] => [
  "The Abyss Sovereign fell, and the last rift closed.",
  "The old city had stood in the night for a long time. This morning the sun came up over its towers.",
  `${hero} set the sword down beside the Warp crystal and watched the light reach the walls.`,
  "Nine swords still carry a crystal. If the night comes back, they will be ready.",
];
