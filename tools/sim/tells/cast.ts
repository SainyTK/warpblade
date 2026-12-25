import type { Game } from "../load.ts";

export interface Actor {
  /** the foe kind, or the stage whose boss or mini boss it is */
  type: string;
  fight: "none" | "mini" | "boss";
  stage: string | null;
  label: string;
}

const OLD_KINDS = ["wisp", "husk", "thornback", "moth", "mire", "stormkite", "golem", "sprite", "stalker", "eye", "maw"];

/** every foe of the ten stages and the older kinds, then every stage's mini boss and boss in its own fight */
export function castList(game: Game): Actor[] {
  const stages = Object.values(game.stages.STAGES) as {
    id: string;
    ladder: { foe: string }[];
    boss: string;
    mini: { base: string; name: string };
  }[];
  const seen = new Set<string>();
  const actors: Actor[] = [];
  const add = (actor: Actor): void => {
    const key = `${actor.fight}:${actor.type}:${actor.stage}`;
    if (!seen.has(key)) {
      seen.add(key);
      actors.push(actor);
    }
  };
  for (const stage of stages) {
    for (const { foe } of stage.ladder) {
      add({ type: foe, fight: "none", stage: stage.id, label: foe });
    }
  }
  for (const type of OLD_KINDS) {
    add({ type, fight: "none", stage: null, label: type });
  }
  for (const stage of stages) {
    add({ type: stage.mini.base, fight: "mini", stage: stage.id, label: `${stage.id} mini (${stage.mini.base})` });
    add({ type: stage.boss, fight: "boss", stage: stage.id, label: `${stage.id} boss (${stage.boss})` });
  }
  return actors;
}
