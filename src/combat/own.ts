import { rememberPerSeat } from "../game/seatMemory";
import { character, hero } from "../game/state";
import { kit } from "./form";

interface Owned {
  /** the hero and class the state belongs to */
  of: string;
  state: object;
}

let owned: Owned = { of: "", state: {} };

rememberPerSeat({
  hostOnly: true,
  save: () => owned,
  load(saved) {
    owned = saved as Owned;
  },
  fresh: (): Owned => ({ of: "", state: {} }),
});

const now = (): string => `${character.id}/${hero.form}`;

/** the kit's own state of the hero in play; a hero or class not met before starts with a fresh one */
export function own<T extends object>(): T {
  if (owned.of !== now()) {
    owned = { of: now(), state: kit().own() };
  }
  return owned.state as T;
}

export function setOwn(state: object): void {
  owned = { of: now(), state };
}
