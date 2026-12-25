import type { FormId } from "../../types/heroSheet";
import { BASE_FORM } from "../../utils/forms";

const PORTRAITS = import.meta.glob<string>("../../heroes/*/art/*-portrait.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

const pathOf = (hero: string, form: FormId): string => `../../heroes/${hero}/art/${form}-portrait.webp`;

export const portraitUrl = (hero: string, form: FormId): string | undefined =>
  PORTRAITS[pathOf(hero, form)] ?? PORTRAITS[pathOf(hero, BASE_FORM)];
