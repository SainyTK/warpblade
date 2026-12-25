import { rememberPerSeat } from "../game/seatMemory";

let current: object = {};

rememberPerSeat({
  hostOnly: true,
  save: () => current,
  load(saved) {
    current = saved as object;
  },
  fresh: () => ({}),
});

export const own = <T extends object>(): T => current as T;

export function setOwn(state: object): void {
  current = state;
}
