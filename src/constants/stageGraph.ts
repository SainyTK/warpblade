import type { StageId, StageTier } from "../types/campaign";

export const STAGE_ORDER: readonly StageId[] = [
  "prologue",
  "marsh",
  "foundry",
  "glacier",
  "skyway",
  "archive",
  "moonlit",
  "veil",
  "blight",
  "citadel",
  "sunken",
  "lantern",
  "dunes",
  "orchard",
  "meridian",
  "theatre",
  "crater",
  "mirrormere",
  "hive",
  "firstrift",
];

export const STAGE_OPENS: Readonly<Record<StageId, readonly StageId[]>> = {
  prologue: ["marsh", "foundry"],
  marsh: ["glacier", "skyway"],
  foundry: ["glacier", "archive"],
  glacier: ["moonlit"],
  skyway: ["moonlit", "veil"],
  archive: ["moonlit", "blight"],
  moonlit: ["veil", "blight"],
  veil: ["citadel"],
  blight: ["citadel"],
  citadel: ["sunken", "lantern"],
  sunken: ["dunes", "orchard"],
  lantern: ["orchard", "meridian"],
  dunes: ["theatre"],
  orchard: ["theatre", "crater"],
  meridian: ["crater"],
  theatre: ["mirrormere"],
  crater: ["hive"],
  mirrormere: ["firstrift"],
  hive: ["firstrift"],
  firstrift: [],
};

export const OPENS_WITH_ALL: readonly StageId[] = ["citadel", "firstrift"];

export const STAGE_TIER: Readonly<Record<StageId, StageTier>> = {
  prologue: 1,
  marsh: 2,
  foundry: 2,
  glacier: 2,
  skyway: 3,
  archive: 3,
  moonlit: 3,
  veil: 4,
  blight: 4,
  citadel: 5,
  sunken: 6,
  lantern: 6,
  dunes: 6,
  orchard: 6,
  meridian: 6,
  theatre: 6,
  crater: 6,
  mirrormere: 6,
  hive: 6,
  firstrift: 6,
};

export const FAR_STAGE_ORDER: readonly StageId[] = STAGE_ORDER.slice(STAGE_ORDER.indexOf("citadel") + 1);
