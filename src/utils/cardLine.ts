import { bindLastWords } from "./bindLastWords";

const NEW_PREFIX = "New: ";
const MOST_TEXT = 84;
const LEADING_FIGURES = 2;
const STEP = /^(.*?)(\S+) to (\S+)(.*)$/;
const FIGURE = /([+-]?\d+(?:\.\d+)?(?:x|%)?)/;

export interface CardLine {
  figure: string;
  text: string;
}

export interface TextPart {
  text: string;
  figure: boolean;
}

const plainStats = (line: string): string => line.replace(/\bAD\b/g, "attack").replace(/\bAP\b/g, "magic");

const capital = (line: string): string => `${line.charAt(0).toUpperCase()}${line.slice(1)}`;

const bare = (line: string): string => line.replace(/\.$/, "");

function widened(lines: readonly string[]): string {
  const last = lines.at(-1);
  if (!last) return "";
  const clause = bare(last).split(";")[0];
  const step = STEP.exec(clause);
  if (!step) return clause;
  const [, label, , to, rest] = step;
  const first = lines.map((line) => STEP.exec(bare(line).split(";")[0])).find((match) => match?.[1] === label);
  return first ? `${label}${first[2]} to ${to}${rest}` : clause;
}

function newest(lines: readonly string[]): string {
  const kept: string[] = [];
  let length = 0;
  for (const line of [...lines].reverse()) {
    length += line.length;
    if (kept.length && length > MOST_TEXT) break;
    kept.unshift(capital(line));
  }
  return kept.join(" ");
}

export function rankCardLine(lines: readonly string[]): CardLine {
  const plain = lines.map(plainStats);
  const fresh = plain.filter((line) => line.startsWith(NEW_PREFIX)).map((line) => line.slice(NEW_PREFIX.length));
  const steps = plain.filter((line) => !line.startsWith(NEW_PREFIX));
  return { figure: capital(widened(steps)), text: bindLastWords(newest(fresh)) };
}

export const leadingFigures = (line: string): string => bare(line).split(", ").slice(0, LEADING_FIGURES).join(", ");

export const plainCardText = (text: string): string => bindLastWords(plainStats(text));

export const figureParts = (line: string): TextPart[] =>
  line
    .split(FIGURE)
    .filter(Boolean)
    .map((text) => ({ text, figure: FIGURE.test(text) }));
