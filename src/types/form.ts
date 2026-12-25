import type { FormId } from "./heroSheet";
import type { HeroKit } from "./kit";
import type { Button, FormLook } from "./moves";

/** the button a technique changes, for its card */
export type TechniqueMove = Button | "air" | "jump" | "all";

export interface TechniqueDef {
  id: string;
  name: string;
  /** the class it belongs to; left out, every class of the hero can hold it */
  form?: FormId;
  /** classes whose moves it does not touch, so they never see it */
  not?: readonly FormId[];
  move: TechniqueMove;
  /** the move it changes, by the name the player knows */
  target: string;
  /** what the first and the second rank do, one short line each */
  ranks: readonly [string, string];
  /** opened by Class Mastery 2 */
  secret?: boolean;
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

/** a hero's base class or one of its two advanced classes, as data */
export interface FormDef {
  id: FormId;
  name: string;
  /** how it plays, in one or two short sentences */
  blurb: string;
  /** what each button does in this class, for the Controls screen and the class choice */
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
