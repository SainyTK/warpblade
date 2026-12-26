# Unlocks and the Codex

A new player starts small and opens more with every run, won or lost.
A new save has Kael and Cerise, the Sunlit Ruins and an empty Armory.
Every hero's classes and techniques can be dealt from the first run; Class Mastery opens the rest (`docs/growth-design.md`).
Stages, Hyper stages, heroes and Armory items open when their goal is met, and some then cost gold.

## One table

Every unlock is one row of `UNLOCKS` (`src/constants/unlocks/`): an id kept in the save, a reward, a goal, and for some a gold price or `secret`.
The folder has one file per kind (`stages.ts`, `heroes.ts`, `items.ts`) and `index.ts` joins them.

- A row without a price is found the moment its goal is met.
- A row with a price goes on sale then and is found when bought: heroes on the hero screen, Hyper stages on the stage screen.
- A secret row shows only ??? until found, and is left out of the next goals on the result screen.

A stage counts as cleared on the clock or by the boss.

## Heroes

| Hero | Goal | Price |
| --- | --- | --- |
| Aldric | Clear the Sunlit Ruins | 300 |
| Vesper | Slay 2,500 foes | 400 |
| Saya | Defeat 3 mini bosses | 550 |
| Yun | Reach rank S | 750 |
| Brynn | Clear the Cinder Foundry | 1,000 |
| Zafir | Defeat 6 stage bosses | 1,350 |
| Calder | Clear a Hyper stage (???) | 1,800 |

The prices are each hero's `CharacterDef.price`.

## Armory items

Each item appears in the Armory when its goal is met; the prices and effects are in `docs/meta-progress.md`.

| Item | Goal |
| --- | --- |
| Vitality | Slay 25 foes |
| Honed Edge | Reach level 4 |
| Breaker | Break 100 foes |
| Skip | Slay 400 foes |
| Wellspring | Reach level 10 |
| Reroll | Slay 1,000 foes |
| Precision | Defeat a mini boss |
| Light Boots | Slay 500 Glimmer Moths |
| Endurance | Make 60 perfect evades |
| Lodestone | Bank 1,000 gold from runs |
| Aftershock | Defeat a stage boss |
| Banish | Execute 150 foes |
| Growth | Advance into a class in 5 runs |
| Greed | Bank 2,500 gold from runs |
| Curse | Clear 3 different stages (???) |
| Kindled | Reach level 15 |
| Ember Heart | Execute 60 foes |
| Steady Hands | Make 150 perfect evades |
| Padded Mail | Fall in 3 runs |
| Rank Keeper | Reach rank A |
| Keen Finish | Execute 400 foes |
| Long Break | Break 15 big foes |
| Wide Hand | Master a class |
| Crystal Lens | Clear 5 different stages |
| Crystal Bell | See 5 rift events through |
| Quick Rise | Fall in 8 runs |
| Treasure Nose | Open 40 chests |
| Patron | Advance into a class in 15 runs |
| Star Chart | See 12 rift events through |
| Vow Keeper | Clear 3 stages under Vows |

## Stages and Hyper stages

The stage graph is `STAGE_OPENS` in `src/constants/stageGraph.ts`.
Clearing a stage opens the stages it leads to; the Abyss Citadel needs both Veil Spires and Blightroot Hollow, and The First Rift both Mirrormere and Amber Hive.

| Clear | Opens |
| --- | --- |
| Sunlit Ruins | Storm Marsh, Cinder Foundry |
| Storm Marsh | Frostglass Caverns, Thunderhead Skyway |
| Cinder Foundry | Frostglass Caverns, Drowned Archive |
| Frostglass Caverns | Moonlit Ruins |
| Thunderhead Skyway | Moonlit Ruins, Veil Spires |
| Drowned Archive | Moonlit Ruins, Blightroot Hollow |
| Moonlit Ruins | Veil Spires, Blightroot Hollow |
| Veil Spires and Blightroot Hollow | Abyss Citadel |
| Abyss Citadel | Sunken Court, Lantern Market |
| Sunken Court | Glass Dunes, Bone Orchard |
| Lantern Market | Bone Orchard, Brass Meridian |
| Glass Dunes | Hollow Theatre |
| Bone Orchard | Hollow Theatre, Starfall Crater |
| Brass Meridian | Starfall Crater |
| Hollow Theatre | Mirrormere |
| Starfall Crater | Amber Hive |
| Mirrormere and Amber Hive | The First Rift |

A stage clear puts that stage's Hyper version on sale for 150, 300, 450, 600, 900 or 1,100 gold by tier (`HYPER_PRICE`).
Clearing a Hyper stage gives its reward once: one more reroll, skip or banish in every run (`HYPER_REWARD` in `src/constants/unlocks/stages.ts`).
The Rift Arts that eight of them gave until 2.0 became pick tools.

## Journeys, Vows and Practice

- The Expedition and the Daily Rift open with the first stage clear.
- The Hall of Lords opens once three different bosses have been slain.
- Vows can be sworn on any stage the player has cleared.
- Practice is open from the start, with every hero and class in it.

## Pacing

`docs/growth-review/unlock-sim.mts` measured the 1.x table on 27 November 2026, with skill unlocks that 2.0 removed.
Its results no longer describe the game and are not repeated here; the 2.0 table has not been measured yet.

## The run and the result screen

`src/store/unlocks.ts` checks every row after every feat, after every purchase and once as the game loads.
It owns what is found, what was found since the run began (`unlockedThisRun()`) and each goal's count at the run's start.

The stage result screen shows:

- Unlocked: `unlockedThisRun()`, each with its kind (Armory, Hero, Stage open, Every run).
- Next goals: the three closest goals with a bar, the count and, in green, what this run added (`closestGoals()`); goals this run moved come first.

A fallen run keeps its gold, kill counts and goal progress and counts one fall; only a cleared run counts a stage clear.

## Goals

A goal is a `Goal` read from the tracked stats and the meta save (`docs/achievements.md`); `goalText()` in `src/utils/goalText.ts` writes it for the screens.
The unlocks add these goal kinds:

| Goal | Counts |
| --- | --- |
| `heroStat` | a hero's kills, best level, mini boss kills, stage boss kills and stage clears |
| `classesMastered` | classes at Mastery 5 |
| `goldSpent` | gold in Armory levels now owned plus gold paid for unlocks |
| `armoryLevels` | Armory levels owned |

They also read the `falls` count, the best `level` and `rank`, `foeKills`, `coinsBanked`, `miniKills`, `bossKills`, `stageClears`, `executions`, `breaks`, `perfects`, `counters`, `classes` and `ascensions`.
The engine sends `perfectDodge`, `counter`, `execute`, `broke` and `rankReached`; growth sends `classTaken`, `ascended`, `levelReached` and `chestOpened`.

## Co-op

Co-op runs count.
On the host, `feat()` hands each feat to the room (`HostRun.shareFeat`).
Kills, waves, run ends and stage clears count for every player, each under their own hero.
Levels, classes, ascensions, executions, perfects, chests and the rest count for the player whose hero did it.
The host records its own share and sends each guest theirs (`{ t: "feat" }`), which the guest records in its own save.
A guest sends its loadout (Armory levels switched on, pick tools and the classes whose secret technique is open) when it joins and after each change, and the host deals that guest's cards from it.

## Where the player sees them

- A banner in the achievement style, in crystal, when something is found or goes on sale.
- The result screen, as above.
- The Codex: the Armory's items and each hero's classes, techniques and ascensions (`docs/growth-design.md`, "Discovery").
  A locked Armory item shows a dark silhouette, its name, what opens it and a bar; a secret one only ???.
- The hero screen: a locked hero shows the padlock with its goal and bar, or its price once for sale.
- The Armory lists the items found and how many are still locked.

A playtest session (`warpblade-playtest`) has everything found and finds nothing.

## Saving

The `warpblade-meta-v3` save keeps `unlocks` (found unlock ids, hero ids included) and `seen` (classes, techniques and ascensions held at least once, for the Codex).
Skill unlock ids and recipes from a 1.x save are dropped, and gold paid for skills comes back (`docs/meta-progress.md`, "Saving").
