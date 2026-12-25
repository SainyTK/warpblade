/**
 * Whether the player is on a touch screen right now: true on coarse pointers and after any touch,
 * false again after a key press, so keyboard play hides the controller.
 */
let touching = matchMedia("(pointer: coarse)").matches;

export const isTouchMode = (): boolean => touching;

function setTouching(on: boolean): void {
  touching = on;
  document.documentElement.classList.toggle("touch-mode", on);
}

export function watchTouchMode(): void {
  setTouching(touching);
  addEventListener(
    "pointerdown",
    (ev) => {
      if (ev.pointerType === "touch") setTouching(true);
    },
    { capture: true },
  );
  addEventListener("keydown", () => {
    setTouching(false);
  });
}
