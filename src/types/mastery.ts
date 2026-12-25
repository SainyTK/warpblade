import type { FormId } from "./heroSheet";

export type MasteryPoints = Readonly<Record<string, number>>;

export interface MasteryGain {
  hero: string;
  form: FormId;
  gained: number;
  before: number;
  after: number;
}
