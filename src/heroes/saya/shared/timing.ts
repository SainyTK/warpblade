export interface Glint {
  at: number;
  span: number;
}

export type Grade = "tap" | "hasty" | "perfect" | "tired";

export const TAP_SECONDS = 0.13;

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
