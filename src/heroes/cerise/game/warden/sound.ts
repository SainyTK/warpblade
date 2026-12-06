import { sfx } from "../../../../services/audio";
import { THORN_BURST } from "../../constants/warden";

/** a foe's thorns bursting: the shatter, pitched up to a short snap. One per foe, however many thorns it held */
export function thornsSnap(): void {
  sfx.shatter(THORN_BURST.pitch);
}
