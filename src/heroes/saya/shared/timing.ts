/** when the blade glints in the stance, and for how long */
export interface Glint {
  at: number;
  span: number;
}

export type Grade = "tap" | "hasty" | "perfect" | "tired";

/** let go sooner than this and J was a tap */
export const TAP_SECONDS = 0.13;

export function gradeOf(t: number, glint: Glint): Grade {
  if (t < TAP_SECONDS) {
    return "tap";
  }
  if (t < glint.at) {
    return "hasty";
  }
  return t <= glint.at + glint.span ? "perfect" : "tired";
}
