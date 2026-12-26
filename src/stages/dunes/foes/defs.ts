import type { EnemyDef } from "../../../constants/enemies";
import type { DunesFoe } from "./ids";

export const DUNES_DEFS = {
  scarabling: { rank: "minion", hp: 80, xp: 16, weight: 0, launchable: true, name: "Scarabling" },
  sandgnat: { rank: "minion", hp: 44, xp: 11, weight: 0, launchable: true, name: "Sand Gnat" },
  dunejackal: { rank: "minion", hp: 80, xp: 16, weight: 0.35, launchable: true, name: "Dune Jackal" },
  glassvulture: { rank: "minion", hp: 44, xp: 11, weight: 0.1, launchable: true, name: "Glass Vulture" },
  sandshade: { rank: "minion", hp: 80, xp: 16, weight: 0.4, launchable: true, name: "Sand Shade" },
  cactusidol: { rank: "minion", hp: 100, xp: 18, weight: 0.7, launchable: true, name: "Cactus Idol" },
  sunpriest: { rank: "minion", hp: 60, xp: 14, weight: 0.3, launchable: true, name: "Sun Priest" },
  stinglancer: { rank: "minion", hp: 80, xp: 16, weight: 0.6, launchable: true, name: "Sting Lancer" },
  mirageserpent: { rank: "minion", hp: 60, xp: 14, weight: 0.4, launchable: true, name: "Mirage Serpent" },
  sphinxgolem: { rank: "minion", hp: 200, xp: 28, weight: 0.95, launchable: false, name: "Sphinx Golem" },
  scarabvizier: { rank: "minion", hp: 200, xp: 30, weight: 0.85, launchable: false, name: "Scarab Vizier" },
  dunetyrant: { rank: "boss", hp: 860, xp: 240, weight: 0.95, launchable: false, name: "The Dune Tyrant" },
} satisfies Record<DunesFoe, EnemyDef>;
