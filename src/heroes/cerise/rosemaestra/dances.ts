import { giveEnergy, own, tech } from "../../../combat";
import { hero, progress } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { MoveRun } from "../../../types/moves";
import { phraseOf } from "../shared/common";
import { tempoCap } from "../shared/tempo";
import { BLOOM_BEAT, startBloom } from "./bloom";
import { plantAround, rosesNear } from "./roses";

export interface DancesState {
  carouselRun: MoveRun | null;
  cadenceAt: number;
}

export const freshDances = (): DancesState => ({ carouselRun: null, cadenceAt: 0 });

const CAROUSEL = { reach: 100, every: BLOOM_BEAT / 2 } as const;
const CAROUSEL_POWER = [0, 0.5, 1] as const;
const CADENCE = { every: 8, reach: 120, roses: 3, energy: 0.5, chime: 8 } as const;

export function turnCarousel(run: MoveRun): void {
  const rank = tech("ce_m_carousel");
  const state = own<DancesState>();
  if (rank === 0 || run.id !== "turnOn" || state.carouselRun === run) {
    return;
  }
  state.carouselRun = run;
  startBloom(
    { power: CAROUSEL_POWER[rank], every: CAROUSEL.every, cap: tempoCap(), quiet: true },
    rosesNear(hero.x, CAROUSEL.reach),
  );
}

export function closeCadence(): void {
  const rank = tech("ce_m_cadence");
  const state = own<DancesState>();
  const at = phraseOf();
  if (rank === 0 || at === 0 || at % CADENCE.every !== 0) {
    state.cadenceAt = at === 0 ? 0 : state.cadenceAt;
    return;
  }
  if (state.cadenceAt === at) {
    return;
  }
  state.cadenceAt = at;
  plantAround(hero.x, CADENCE.reach, CADENCE.roses);
  sfx.chime(CADENCE.chime);
  if (rank > 1) {
    giveEnergy(progress.stats.energy * CADENCE.energy);
  }
}
