import "./touch.css";
import { burstReady } from "../../combat";
import { haptics } from "../../services/haptics";
import type { TouchButtonAction } from "../../types/touch";
import { touchUnit } from "../../utils/touchReach";
import { byId } from "../dom";
import { bindButtons } from "./bindButtons";
import { bindStick } from "./bindStick";
import { buildController } from "./buildController";
import { buttonLook } from "./buttonLook";
import type { TouchController } from "./controller";
import { drawButtonFace } from "./drawButtonFace";
import { touchIcon } from "./icons";
import { guardPage, ownTouches } from "./ownTouches";
import { dropAll } from "./touchInput";
import { isTouchMode, watchTouchMode } from "./touchMode";

const BURST_READY_MS = 24;

interface Bound {
  ctl: TouchController;
  pressed: () => ReadonlySet<TouchButtonAction>;
  reset: () => void;
  faces: string[];
  shown: boolean;
  burst: boolean;
}
let bound: Bound | null = null;

const unitFor = (): number => touchUnit(innerWidth, innerHeight);

export function bindTouch(): void {
  const ctl = buildController(byId("touch"));
  const resize = () => {
    ctl.root.style.setProperty("--px", String(unitFor()));
  };
  resize();
  addEventListener("resize", resize);
  ownTouches(ctl.stickZone);
  ownTouches(ctl.buttonZone);
  const resetStick = bindStick(ctl, unitFor);
  const buttons = bindButtons(ctl);
  const reset = () => {
    resetStick();
    buttons.reset();
    dropAll();
  };
  watchTouchMode();
  guardPage(reset);
  bound = { ctl, pressed: buttons.pressed, reset, faces: ctl.buttons.map(() => ""), shown: false, burst: false };
}

function show(b: Bound, on: boolean): void {
  if (on === b.shown) {
    return;
  }
  b.shown = on;
  b.ctl.root.hidden = !on;
  document.documentElement.classList.toggle("touch-play", on);
  if (!on) {
    b.reset();
  }
}

export function syncTouch(fighting: boolean): void {
  if (!bound) {
    return;
  }
  const b = bound;
  show(b, fighting && isTouchMode());
  if (!b.shown) {
    return;
  }
  const full = burstReady();
  if (full && !b.burst) {
    haptics.pulse(BURST_READY_MS);
  }
  b.burst = full;
  const pressed = b.pressed();
  b.ctl.buttons.forEach((button, i) => {
    const { action } = button.spec;
    const look = buttonLook(button.spec, pressed.has(action));
    const key = Object.values(look).join("|");
    if (key === b.faces[i]) {
      return;
    }
    b.faces[i] = key;
    button.el.classList.toggle("lit", look.lit);
    drawButtonFace(button.face, look, touchIcon(action, look.accent));
  });
}
