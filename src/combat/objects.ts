import { rememberPerSeat } from "../game/seatMemory";
import type { SpriteView } from "../types/stageView";

/** something a hero leaves in the world that acts on its own: a thrown blade, a standing storm, a mirage */
export interface HeroObject {
  /** false once it is over */
  step(dt: number): boolean;
  views?(): readonly SpriteView[];
  /** for the kit to find its own */
  tag?: string;
}

const MOST_OBJECTS = 48;
let objects: HeroObject[] = [];

rememberPerSeat({
  hostOnly: true,
  save: () => objects,
  load(saved) {
    objects = saved as HeroObject[];
  },
  fresh: () => [],
});

export function addObject<T extends HeroObject>(object: T): T {
  if (objects.length >= MOST_OBJECTS) {
    objects.shift();
  }
  objects.push(object);
  return object;
}

export const objectsTagged = (tag: string): readonly HeroObject[] => objects.filter((o) => o.tag === tag);

export const heroObjects = (): readonly HeroObject[] => objects;

export function stepObjects(dt: number): void {
  const running = objects;
  objects = [];
  const kept = running.filter((o) => o.step(dt));
  objects = [...kept, ...objects];
}

export function clearObjects(): void {
  objects = [];
}
