import { CLUSTER_ANCHOR, STICK, TOUCH_BUTTONS, TOUCH_SCALE } from "../constants/touch";

export const touchUnit = (width: number, height: number): number =>
  Math.min(
    TOUCH_SCALE.max,
    Math.max(TOUCH_SCALE.min, Math.floor(Math.min(width, height) / TOUCH_SCALE.shortSidePerPixel)),
  );

export function buttonCenter(angle: number, reach: number): [number, number] {
  const a = (angle * Math.PI) / 180;
  return [CLUSTER_ANCHOR.right - Math.cos(a) * reach, CLUSTER_ANCHOR.bottom + Math.sin(a) * reach];
}

const ART_HEIGHT = Math.max(
  STICK.rest.bottom + STICK.base / 2,
  ...TOUCH_BUTTONS.map((spec) => buttonCenter(spec.angle, spec.reach)[1] + spec.size / 2),
);

export const touchHeight = (width: number, height: number): number => Math.ceil(ART_HEIGHT * touchUnit(width, height));
