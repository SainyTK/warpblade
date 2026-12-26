import type { RunRates } from "./armory";

export type VowId =
  | "heavyblows"
  | "thickhides"
  | "quickfeet"
  | "fullfield"
  | "gildedhost"
  | "thincrystal"
  | "nohearts"
  | "glassoath"
  | "silentcrystal"
  | "fewwords"
  | "longfall"
  | "angrylords";

export type PactId =
  | "bloodink"
  | "ironbreath"
  | "heavyhand"
  | "quicktongue"
  | "longnight"
  | "hungryblade"
  | "crackedcrystal"
  | "openhand"
  | "burningwick"
  | "featheroath"
  | "giantsbargain"
  | "gamblerseye"
  | "laststand"
  | "goldfever"
  | "thunderstep"
  | "embertrail"
  | "frostanswer"
  | "secondwind"
  | "scholar"
  | "butcher"
  | "stoneskin"
  | "duelistsmark"
  | "reaper"
  | "mirrorshard";

export type Trait =
  | "silentCrystal"
  | "airStep"
  | "heavierBreaks"
  | "steadyBlows"
  | "lastStand"
  | "thunderStep"
  | "emberTrail"
  | "frostAnswer"
  | "secondWind"
  | "butcher"
  | "stoneSkin"
  | "duelistsMark"
  | "reaper"
  | "mirrorShard";

interface BondBase {
  name: string;
  rates?: Partial<RunRates>;
  trait?: Trait;
}

export interface VowDef extends BondBase {
  id: VowId;
  text: string;
  pay: number;
}

export interface PactDef extends BondBase {
  id: PactId;
  gift: string;
  cost: string;
}
