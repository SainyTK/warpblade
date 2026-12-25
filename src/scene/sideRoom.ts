import { FOREGROUND } from "../constants/depth";
import { FW, RES } from "../constants/stage";
import { clamp } from "../utils/math";

const WHOLE = 256;
const span = FOREGROUND.edgeFade * RES;
const thinning = Uint16Array.from({ length: FW }, (_, x) => WHOLE * clamp(Math.min(x, FW - 1 - x) / span));

let open = false;

export function setSideRoom(hasRoom: boolean): void {
  open = hasRoom;
}

export const edgeThinning = (): Uint16Array | null => (open ? thinning : null);
