import type { FormId } from "./heroSheet";

/** Class Mastery as the save keeps it: points by "<hero>/<class>" */
export type MasteryPoints = Readonly<Record<string, number>>;

export interface MasteryGain {
  hero: string;
  form: FormId;
  gained: number;
  before: number;
  after: number;
}
