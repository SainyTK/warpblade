import type { ArtDef, ArtFigureUnit, ArtLevel } from "../types/art";
import { bindLastWords } from "./bindLastWords";
import { levelRow } from "./levelRow";

type FigureUnit = ArtFigureUnit | "times";

interface Figure {
  label: string;
  value: number;
  unit: FigureUnit;
}

const decimal = (value: number): string => `${Number(value.toFixed(2))}`;

const span =
  (each: (value: number) => string, tail: string) =>
  (before: number | undefined, after: number): string | null => {
    const to = each(after);
    if (before === undefined) return `${to}${tail}`;
    const from = each(before);
    return from === to ? null : `${from} to ${to}${tail}`;
  };

const growth = (before: number | undefined, after: number): string | null => {
  if (before === undefined || before <= 0) return null;
  const share = Math.round((after / before - 1) * 100);
  if (share === 0) return null;
  return share > 0 ? `+${share}%` : `${share}%`;
};

const UNITS: Readonly<Record<FigureUnit, (before: number | undefined, after: number) => string | null>> = {
  times: span((value) => `${decimal(value)}x`, " attack"),
  px: growth,
  seconds: span(decimal, " s"),
  stacks: span(decimal, " stacks"),
  count: span(decimal, ""),
  percent: span((value) => `+${Math.round(value * 100)}%`, ""),
};

function figures(row: ArtLevel): Figure[] {
  const base: Figure[] = [
    { label: "damage", value: row.damageTimesAttack, unit: "times" },
    { label: "size", value: row.radius, unit: "px" },
    { label: "reach", value: row.range, unit: "px" },
  ];
  const freeze: Figure[] = row.freeze > 0 ? [{ label: "freeze", value: row.freeze, unit: "seconds" }] : [];
  return [...base, ...freeze, ...row.effects];
}

function stepText(before: Figure | undefined, after: Figure): string | null {
  const step = UNITS[after.unit](before?.value, after.value);
  return step === null ? null : `${after.label} ${step}`;
}

export function artLevelText(art: ArtDef, level: number): string {
  if (level <= 1) return art.text;
  const before = figures(levelRow(art.levels, level - 1));
  const steps = figures(levelRow(art.levels, level))
    .map((after) =>
      stepText(
        before.find((figure) => figure.label === after.label),
        after,
      ),
    )
    .filter((step): step is string => step !== null)
    .join(", ");
  return bindLastWords(`${steps.charAt(0).toUpperCase()}${steps.slice(1)}.`);
}
