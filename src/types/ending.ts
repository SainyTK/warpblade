import type { StageId } from "./campaign";
import type { FormId } from "./heroSheet";

export interface EndingRecord {
  hero: string;
  form: FormId;
  seconds: number;
}

export type EndingId = "dawn" | "home";

export interface EndingDef {
  stage: StageId;
  place: StageId;
  title: string;
  lines(hero: string): readonly string[];
}
