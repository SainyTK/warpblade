import { addObject } from "../../../combat";

export function later(seconds: number, act: () => void): void {
  let left = seconds;
  addObject({
    step(dt) {
      left -= dt;
      if (left <= 0) {
        act();
      }
      return left > 0;
    },
  });
}
