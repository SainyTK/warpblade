const SHEETS = import.meta.glob("/src/heroes/*/art/*.json");

export const heroSheetIds = (): string[] =>
  Object.keys(SHEETS).map((path) => path.replace("/src/heroes/", "").replace("/art/", "/").replace(".json", ""));
