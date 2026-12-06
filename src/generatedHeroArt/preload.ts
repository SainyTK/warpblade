import { registerHeroArt } from "../rig";
import type { CharacterDef, HeroSkin } from "../types/character";
import type { JobDef } from "../types/job";
import { createGeneratedPainter } from "./canvasPainter";
import { loadGeneratedHeroArt, type RepaintedArt } from "./load";

async function install(id: string, skin: HeroSkin, from?: RepaintedArt): Promise<void> {
  const art = await loadGeneratedHeroArt(id, from).catch((error: unknown) => {
    console.warn(`Generated art could not load for ${id}`, error);
    return undefined;
  });
  if (art) {
    registerHeroArt(skin, createGeneratedPainter(skin, art));
  }
}

interface ArtRosterHero extends Pick<CharacterDef, "id" | "skin"> {
  jobs?: readonly Pick<JobDef, "id" | "skin" | "repaint">[];
}

export async function preloadGeneratedRoster(roster: readonly ArtRosterHero[]): Promise<void> {
  await Promise.all(
    roster.flatMap((hero) => [
      install(hero.id, hero.skin),
      ...(hero.jobs ?? []).map((job) =>
        install(`${hero.id}-${job.id}`, job.skin, job.repaint && { base: hero.id, repaint: job.repaint }),
      ),
    ]),
  );
}
