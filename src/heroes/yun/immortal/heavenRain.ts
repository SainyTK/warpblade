import { tech } from "../../../combat";
import { hero } from "../../../game/state";
import { plantAt } from "../shared/command";
import { rain } from "../shared/swordRain";
import { beginRain } from "./heavenAndEarth";

const RAIN = { every: 0.12, spread: 18, power: 0.9, breaks: 0.35, kind: "skill", move: "heavenRain" } as const;
const DROPS = 18;
const LONGER = 8;
const AHEAD = 14;

export function heavenRain(): void {
  const drops = DROPS + (tech("yu_im_rain") > 0 ? LONGER : 0);
  beginRain(drops * RAIN.every);
  rain({
    ...RAIN,
    drops,
    at: () => [hero.x + hero.face * AHEAD, hero.y],
    landed: (x, y) => {
      if (tech("yu_im_rain") > 1) {
        plantAt(x, y);
      }
    },
  });
}
