import type { StageDef } from "../types/campaign";
import type { EnemyType } from "../types/enemy";

export const stageFoes = (stage: StageDef): EnemyType[] => [
  ...new Set<EnemyType>([
    ...stage.ladder.map((entry) => entry.foe),
    stage.boss,
    stage.mini.base,
    ...stage.mini.adds,
    ...(stage.calls ?? []),
  ]),
];
