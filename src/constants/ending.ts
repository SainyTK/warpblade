import type { StageId } from "../types/campaign";
import type { EndingDef, EndingId } from "../types/ending";

export const ENDINGS: Readonly<Record<EndingId, EndingDef>> = {
  dawn: {
    stage: "citadel",
    place: "prologue",
    title: "The night is over",
    lines: (hero) => [
      "The Abyss Sovereign fell, and the last rift over the city closed.",
      "The old city had stood in the night for a long time. This morning the sun came up over its towers.",
      `${hero} set the sword down beside the Warp crystal and watched the light reach the walls.`,
      "Then the crystal turned, and showed ten lands on the other side.",
    ],
  },
  home: {
    stage: "firstrift",
    place: "firstrift",
    title: "The sword comes home",
    lines: (hero) => [
      "The First Knight let go of the sword he had thrown so long ago.",
      `${hero} pulled it from the stone. It was cold, and very light.`,
      "Behind the last rift there was only a field, some wind, and the way back.",
      "Nine swords still carry a crystal. None of them has to be thrown today.",
    ],
  },
};

export const ENDING_IDS: readonly EndingId[] = ["dawn", "home"];

export const endingOf = (stage: StageId): EndingId | null =>
  ENDING_IDS.find((id) => ENDINGS[id].stage === stage) ?? null;
