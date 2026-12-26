import type { FormId } from "./heroSheet";
import type { HeroKit } from "./kit";
import type { Button, FormLook } from "./moves";

export type TechniqueMove = Button | "air" | "jump" | "all";

export interface TechniqueDef {
  id: string;
  name: string;
  form?: FormId;
  not?: readonly FormId[];
  move: TechniqueMove;
  target: string;
  ranks: readonly [string, string];
  secret?: boolean;
  deep?: boolean;
  needs?: readonly [string, string];
}

export interface AscensionDef {
  id: string;
  form: FormId;
  name: string;
  text: string;
}

export interface FormStats {
  hp: number;
  attack: number;
  speed: number;
}

export interface FormDef {
  id: FormId;
  name: string;
  blurb: string;
  buttons: Readonly<Record<Button, string>>;
  look: FormLook;
  stats: FormStats;
}

export interface HeroForms {
  base: FormDef;
  classes: readonly [FormDef, FormDef];
  techniques: readonly TechniqueDef[];
  ascensions: readonly AscensionDef[];
}

export type HeroKits = Readonly<Record<FormId, HeroKit>>;
