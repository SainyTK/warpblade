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

const UNITS: Readonly<Record<FigureUnit, { each: (value: number) => string; tail: string }>> = {
  times: { each: (value) => `${decimal(value)}x`, tail: " attack" },
  px: { each: decimal, tail: " px" },
  seconds: { each: decimal, tail: " s" },
  stacks: { each: decimal, tail: " stacks" },
  count: { each: decimal, tail: "" },
  percent: { each: (value) => `+${Math.round(value * 100)}%`, tail: "" },
};

function figures(row: ArtLevel): Figure[] {
  const base: Figure[] = [
    { label: "damage", value: row.damageTimesAttack, unit: "times" },
    { label: "radius", value: row.radius, unit: "px" },
    { label: "reach", value: row.range, unit: "px" },
  ];
  const freeze: Figure[] = row.freeze > 0 ? [{ label: "freeze", value: row.freeze, unit: "seconds" }] : [];
  return [...base, ...freeze, ...row.effects];
}

function stepText(before: Figure | undefined, after: Figure): string | null {
  const unit = UNITS[after.unit];
  const to = unit.each(after.value);
  if (!before) return `${after.label} ${to}${unit.tail}`;
  const from = unit.each(before.value);
  return from === to ? null : `${after.label} ${from} to ${to}${unit.tail}`;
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
