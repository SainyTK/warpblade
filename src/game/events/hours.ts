import { PAL } from "../../constants/palette";
import { RED_HOUR, STILL_HOUR } from "../../constants/riftEvents";
import { GROUND, W } from "../../constants/stage";
import { glow, hairline, place, viewX } from "../../engine/frame";
import type { Color } from "../../types/color";
import type { Effect } from "../../types/effect";
import type { RiftEvent } from "../../types/riftEvent";
import { hex } from "../../utils/color";
import { grain } from "../../utils/grain";
import { clamp } from "../../utils/math";
import { setHour } from "./moods";
import { eventWon } from "./won";

const RED = hex("#ff5a4a");
const EASE = 0.8;
const MOTES = 40;

function createHour(hour: "red" | "still", seconds: number, light: Color, drift: number, end: string): Effect {
  let t = 0;
  setHour(hour);
  return {
    update(dt) {
      t += dt;
      if (t < seconds) {
        return true;
      }
      setHour(null);
      eventWon(end);
      return false;
    },
    draw() {
      place();
      const k = Math.min(clamp(t / EASE), clamp((seconds - t) / EASE));
      const left = viewX();
      for (let i = 0; i < MOTES; i++) {
        const u = (grain(i, 3) + t * drift * (0.5 + grain(i, 7))) % 1;
        const x = left + ((grain(i, 11) * W + t * 6 * drift) % W);
        const y = GROUND - u * GROUND;
        hairline(x, y, x, y - 4 * Math.abs(drift) - 1, light, k * (0.3 + 0.5 * grain(i, 5)));
      }
      glow(left + W / 2, GROUND, W * 0.6, light, 0.3 * k);
      for (const side of [0, W]) {
        glow(left + side, 90, 170, light, 0.42 * k);
      }
    },
  };
}

export const redHour: RiftEvent = {
  id: "redhour",
  name: "The red hour. Fast foes, twice the gold",
  begin: () => createHour("red", RED_HOUR.seconds, RED, 0.9, "The red hour passes"),
};

export const stillHour: RiftEvent = {
  id: "stillhour",
  name: "The still hour. Foes slow down",
  begin: () => createHour("still", STILL_HOUR.seconds, PAL.hour[4], 0.12, "Time moves again"),
};
