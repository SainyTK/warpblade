import { quantile } from "./quantile";

export const median = (values: readonly number[]): number | null => quantile(values, 0.5);
