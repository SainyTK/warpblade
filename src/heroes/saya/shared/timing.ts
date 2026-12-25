/** when the blade glints in the stance, and for how long */
export interface Glint {
  at: number;
  span: number;
}

export type Grade = "tap" | "hasty" | "perfect" | "tired";

/** let go sooner than this and J was a tap */
export const TAP_SECONDS = 0.13;

/** the grade of a draw let go after `t` seconds in the stance, `lag` of them only the way from a guest's keyboard */
export function gradeOf(t: number, glint: Glint, lag: number): Grade {
  if (t < TAP_SECONDS) {
    return "tap";
  }
  const seen = t - lag;
  if (seen < glint.at) {
    return "hasty";
  }
  return seen <= glint.at + glint.span ? "perfect" : "tired";
}
