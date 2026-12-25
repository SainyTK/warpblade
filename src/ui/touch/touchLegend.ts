import { BUTTON_NAME, CARDS_AWAY_TEXT } from "../../constants/input";
import { JUMP_TEXT, STICK_DIRECTIONS, TOUCH_ACCENT, TOUCH_BUTTONS } from "../../constants/touch";
import type { FormDef } from "../../types/form";
import type { ButtonLook, TouchButtonAction } from "../../types/touch";
import { hex } from "../../utils/color";
import { drawButtonFace } from "./drawButtonFace";
import { stickIcon, touchIcon } from "./icons";
import { PixelCanvas } from "./pixelCanvas";

const LEGEND_SIZE = 17;
const LEGEND_SCALE = 2;
const STICK_LOOK: ButtonLook = { pressed: false, ready: true, lit: false, accent: hex("#9a94c4") };

function face(draw: (canvas: PixelCanvas) => void): HTMLElement {
  const box = document.createElement("span");
  box.className = "touch-face";
  const canvas = new PixelCanvas(LEGEND_SIZE);
  draw(canvas);
  canvas.el.style.width = `${LEGEND_SIZE * LEGEND_SCALE}px`;
  box.append(canvas.el);
  return box;
}

function buttonText(action: TouchButtonAction, formDef: FormDef): string {
  if (action === "jump") {
    return `Jump: ${JUMP_TEXT}`;
  }
  return `${BUTTON_NAME[action]}: ${formDef.buttons[action]}`;
}

export function touchLegend(formDef: FormDef): [HTMLElement, string][] {
  const stick = STICK_DIRECTIONS.map((d): [HTMLElement, string] => [
    face((c) => drawButtonFace(c, STICK_LOOK, stickIcon(d.direction))),
    `Stick ${d.direction}: ${d.label}`,
  ]);
  const buttons = TOUCH_BUTTONS.map((spec): [HTMLElement, string] => {
    const accent = spec.action === "core" ? hex(formDef.look.accent) : TOUCH_ACCENT[spec.action];
    const look: ButtonLook = { pressed: false, ready: true, lit: false, accent };
    return [face((c) => drawButtonFace(c, look, touchIcon(spec.action, accent))), buttonText(spec.action, formDef)];
  });
  const leave = document.createElement("span");
  leave.className = "cap cap-wide";
  leave.textContent = "Leave";
  return [...stick, ...buttons, [leave, CARDS_AWAY_TEXT]];
}
