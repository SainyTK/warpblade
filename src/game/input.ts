import { HOLD_STEPS, INPUT_BUFFER_STEPS } from "../constants/input";
import type { InputAction } from "../types/input";
import type { Button } from "../types/moves";
import { rememberPerSeat } from "./seatMemory";

const BUTTONS: ReadonlySet<InputAction> = new Set<Button>(["light", "heavy", "evade", "core", "skill", "burst"]);

const isButton = (a: InputAction): a is Button => BUTTONS.has(a);

/** which actions are held, for how many steps, and which were pressed or let go and not used yet */
const held = new Map<InputAction, number>();
const pressed = new Map<InputAction, number>();
let released: Button[] = [];
/** told of every press and release; a co-op guest sends them to the host */
let watcher: ((action: InputAction, down: boolean) => void) | null = null;

interface InputMemory {
  held: Map<InputAction, number>;
  pressed: Map<InputAction, number>;
  released: Button[];
}

function fill<V>(map: Map<InputAction, V>, from: ReadonlyMap<InputAction, V>): void {
  map.clear();
  for (const [action, value] of from) {
    map.set(action, value);
  }
}

rememberPerSeat({
  hostOnly: true,
  save: (): InputMemory => ({ held: new Map(held), pressed: new Map(pressed), released }),
  load(saved) {
    const from = saved as InputMemory;
    fill(held, from.held);
    fill(pressed, from.pressed);
    released = from.released;
  },
  fresh: (): InputMemory => ({ held: new Map(), pressed: new Map(), released: [] }),
});

export function watchInput(listener: ((action: InputAction, down: boolean) => void) | null): void {
  watcher = listener;
}

export function press(a: InputAction): void {
  if (!held.has(a)) {
    pressed.set(a, 0);
    held.set(a, 0);
  }
  watcher?.(a, true);
}

export function release(a: InputAction): void {
  if (held.delete(a) && isButton(a)) {
    released = [...released, a];
  }
  watcher?.(a, false);
}

export function releaseAll(): void {
  for (const a of [...held.keys()]) {
    release(a);
  }
}

/** forget every unused press, so keys hit in a menu do nothing in the game */
export function clearPresses(): void {
  pressed.clear();
  released = [];
}

/** called once per simulation step: unused presses expire after the buffer */
export function agePresses(): void {
  for (const [a, age] of pressed) {
    if (age >= INPUT_BUFFER_STEPS) {
      pressed.delete(a);
    } else {
      pressed.set(a, age + 1);
    }
  }
  for (const [a, steps] of held) {
    held.set(a, steps + 1);
  }
}

export const isHeld = (a: InputAction): boolean => held.has(a);
/** held long enough to be a hold, and not a tap */
export const isLongHeld = (a: InputAction): boolean => (held.get(a) ?? 0) >= HOLD_STEPS;
export const horizontalDirection = (): number => Number(isHeld("right")) - Number(isHeld("left"));
export const peek = (a: InputAction): boolean => pressed.has(a);

/** true once per press */
export const take = (a: InputAction): boolean => pressed.delete(a);

export function takeReleases(): readonly Button[] {
  const all = released;
  released = [];
  return all;
}
