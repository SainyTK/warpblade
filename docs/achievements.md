# Achievements and hero unlocks

Kael and Cerise are free.
Every other hero starts locked and is bought with coins on the hero screen.
Achievements give the player goals across runs, and most of them pay coins, which feed back into the Armory and the hero unlocks.

## Hero unlocks

A hero's price is `CharacterDef.price` in its `src/heroes/<id>/character.ts`.
A price of 0 means the hero is open from the start.
The prices are fixed for the nine heroes, in roster order:

| Hero | Kael | Cerise | Aldric | Vesper | Saya | Yun | Brynn | Zafir | Calder |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Price | 0 | 0 | 300 | 400 | 550 | 750 | 1000 | 1350 | 1800 |

Each paid hero costs about 1.35 times the one before: the n-th paid hero costs 300 x 1.35^(n - 1), rounded to the nearest 50.

The basis is the coin table in `docs/meta-progress.md`.
A run that reaches wave 8 to 10 banks about 60 to 80 coins and a full clear about 440.
Aldric takes a few good runs, or one run past wave 20 with the achievement coins earned on the way.
Vesper, at 400, takes a few more, Saya, at 550, a few more again, Yun, at 750, about two runs past wave 10 beyond that, Brynn, at 1000, about three more, Zafir, at 1350, about one full clear past that, and Calder, at 1800, about one more.
All seven together cost 6,150 coins, about fourteen full clears.

The hero screen shows a roster of every hero over one panel for the hero in focus; Left and Right, or a tap on a tile, move through them.
A locked hero shows as a black silhouette with a padlock, its panel shows the price, and the bank shows under the title.
The first press asks "Unlock? Press again", the second one buys and makes the hero the choice.
A press the bank cannot pay for shakes the price.
A locked hero never starts a run.
In a co-op lobby, Left and Right step only through the heroes this player has unlocked.

Unlocks and Class Mastery are separate systems with no coins; see `docs/unlocks.md` and `docs/growth-design.md`.

## Tracking

`src/store/achievements.ts` is the one owner of tracking.
The game reports what happens through `feat()` in `src/game/feat.ts`, called where the event already happens:

| Event | Where |
| --- | --- |
| A foe slain, with its rank and type | `killEnemy` in `src/game/kill.ts` |
| A stage section reached | `src/game/adventure/advance.ts` |
| A big foe felled, with the hero | `src/game/adventure/bigFoes.ts` |
| A run ended, cleared or fallen | `endRun` in `src/game/runEnd.ts` |
| A perfect evade, a counter | `src/combat/evade.ts` |
| An execution, with the foe's rank | `src/combat/execute.ts` |
| A foe broken, with its rank | `src/combat/duel/break.ts` |
| A new rank step | `src/combat/rank.ts` |
| The Cinder Smith gone spent | `startSpent` in `src/stages/foundry/foes/cindersmith/spent.ts` |
| A class taken, an ascension taken | `answerPick` in `src/game/progress.ts` |
| A chest opened | `src/game/chests.ts` |
| Coins banked | `bankCoins` in `src/game/coins.ts`, and the co-op host and guest at run end |
| A hero's own stat counted | the hero's kit, through the `heroCount` and `heroBest` feats |

The same feats, and a few more, also feed the unlocks (`docs/unlocks.md`).

Armory levels and heroes bought are read from the meta save, so buying in the Armory or unlocking a hero is checked as soon as it happens.

`applyFeat` in `src/utils/trackedStats.ts` turns an event into new stats, and the goal checks in `src/utils/achievements.ts` read those stats.
Kills are also counted per foe type in `TrackedStats.foes`, and a `foeKills` goal names one foe type and the kills it needs; Shepherd's End is the first.
Stats are saved at the end of each wave and run, and an earned achievement saves at once with its coins.
Co-op runs count too: kills, waves and run ends count for every player in the room under their own hero, and the rest for the player who did it (`docs/unlocks.md`, Co-op).
The studio's playtest bots set `warpblade-playtest` in local storage, and the dev build then unlocks every hero and tracks nothing.

## Saving

Earned achievements and the tracked stats are optional fields of the `warpblade-meta-v3` save: `achievements` and `tracked`.
The kills per foe type are the optional `tracked.foes` record; a save from before 0.12.0 has none and counts from zero, and a foe type the game no longer has is dropped on load.
A save from before them loads with its coins and Armory levels and nothing earned.
`parseMeta` in `src/utils/metaSave.ts` keeps only the ids the game still has.
A 1.x save under `warpblade-meta-v2` and a 0.14.2 save under `warpblade-meta-v1` carry their achievements, tracked stats and heroes over (`docs/meta-progress.md`, Saving).

## Where the player sees them

- A small banner slides down at the top right of the screen when one is earned, in play or in the menu, and play goes on under it.
- The result screen names those earned in the run with their gold, among what the run gained, up to five in all.
- Achievements on the start menu lists them all by group, with the count earned under the title.
  An earned one has a gold trophy and its coins lit.
  One still to earn shows its goal, a progress bar when it counts up, and its coins dimmed.
  A hidden one shows ??? and the achievement that reveals it.

## The list

| Group | Name | Goal | Coins | Hidden until |
| --- | --- | --- | --- | --- |
| Stages | Into the Rift | Reach wave 5 | 15 | |
| Stages | Night Watch | Reach wave 10 | 30 | |
| Stages | Deep Rift | Reach wave 15 | 60 | |
| Stages | Last Era | Reach wave 20 | 100 | |
| Stages | Warpblade | Clear a stage | 300 | Last Era |
| Heroes | Kael's Trial | Clear wave 10 with Kael | 40 | |
| Heroes | Cerise's Trial | Clear wave 10 with Cerise | 40 | |
| Heroes | Aldric's Trial | Clear wave 10 with Aldric | 40 | |
| Heroes | Vesper's Trial | Clear wave 10 with Vesper | 40 | |
| Heroes | Saya's Trial | Clear wave 10 with Saya | 40 | |
| Heroes | Yun's Trial | Clear wave 10 with Yun | 40 | |
| Heroes | Brynn's Trial | Clear wave 10 with Brynn | 40 | |
| Heroes | Zafir's Trial | Clear wave 10 with Zafir | 40 | |
| Heroes | Calder's Trial | Clear wave 10 with Calder | 40 | |
| Heroes | Second Path | Advance into a class | 30 | |
| Heroes | Ascended | Ascend a class | 50 | |
| Heroes | Master | Raise a class to Mastery 5 | 150 | |
| Foes | Culling | Slay 100 foes | 20 | |
| Foes | Thinning the Night | Slay 3,000 foes | 80 | |
| Foes | Endless Blade | Slay 15,000 foes | 200 | Thinning the Night |
| Foes | Giant Slayer | Slay 10 mini bosses | 40 | |
| Foes | Shepherd's End | Slay the Gloam Shepherd | 60 | Night Watch |
| Foes | Bog Breaker | Slay the Bog Hulk 5 times | 50 | Night Watch |
| Foes | Tusk Breaker | Slay the Bramble Tusk 3 times | 40 | |
| Foes | Gate Breaker | Slay the Forge Marshal 3 times | 40 | |
| Foes | Quenched | Catch the Cinder Smith spent 10 times | 40 | |
| Foes | Warden's End | Slay the Rift Warden | 100 | Deep Rift |
| Foes | Lights Out | Defeat The Unblinking | 500 | Warpblade |
| Skill | Shattered Guard | Break 25 foes | 40 | |
| Skill | Untouchable | Make 25 perfect evades | 40 | |
| Skill | Off Balance | Break a mini boss or boss 10 times | 40 | |
| Skill | Executioner | Execute 50 foes | 40 | |
| Skill | Turned Aside | Counter 25 blows | 40 | |
| Skill | Stylish | Reach rank S | 50 | |
| Coins | Coin Purse | Bank 500 coins from runs | 25 | |
| Coins | Treasury | Bank 3,000 coins from runs | 100 | Coin Purse |
| Coins | Outfitted | Buy 10 levels in the Armory | 30 | |
| Coins | New Blood | Unlock a hero with coins | 50 | |
| Stages | Pathfinder | Clear 5 different stages | 60 | |
| Stages | Ten Lands | Clear 10 different stages | 200 | |
| Stages | One Step Beyond | Clear a stage on the far side | 100 | |
| Stages | Twenty Lands | Clear all 20 stages | 600 | One Step Beyond |
| Stages | Where It Began | Clear The First Rift | 400 | One Step Beyond |
| Stages | Hot Blood | Clear a Hyper stage | 60 | |
| Stages | Five Fires | Clear 5 different Hyper stages | 150 | |
| Stages | All Burning | Clear all 20 Hyper stages | 900 | Five Fires |
| Stages | Sworn | Clear a stage under a Vow | 40 | |
| Stages | Thrice Bound | Clear a stage under 3 Vows | 120 | |
| Stages | Five Chains | Clear a stage under 5 Vows | 400 | Thrice Bound |
| Stages | Word Kept | Clear 20 stages under Vows | 200 | |
| Journeys | Setting Out | Clear a leg of an Expedition | 30 | |
| Journeys | There and Back | Complete an Expedition | 150 | |
| Journeys | Deeper | Clear 9 legs of one Expedition | 250 | There and Back |
| Journeys | No Way Home | Clear 12 legs of one Expedition | 600 | Deeper |
| Journeys | Well Travelled | Complete 10 Expeditions | 400 | There and Back |
| Journeys | Signed | Make a Pact | 30 | |
| Journeys | In Debt | Make 40 Pacts | 150 | Signed |
| Journeys | Three Thrones | Fell 3 lords in one Hall of Lords | 120 | |
| Journeys | Eight Thrones | Fell 8 lords in one Hall of Lords | 400 | Three Thrones |
| Journeys | Every Throne | Fell 20 lords in one Hall of Lords | 1200 | Eight Thrones |
| Journeys | Day One | Hold a Daily Rift | 30 | |
| Journeys | A Week of Rifts | Hold 7 Daily Rifts in a row | 300 | Day One |
| Heroes | Many Roads | Ascend a class in 20 runs | 120 | Ascended |
| Heroes | Five Masters | Master 5 classes | 400 | Master |
| Heroes | Master of All | Master 18 classes | 1500 | Five Masters |
| Foes | The Tide Goes Out | Slay The Drowned Queen | 60 | One Step Beyond |
| Foes | Nine Lanterns Out | Slay the Ninetail Matron | 60 | One Step Beyond |
| Foes | Sunset at Last | Slay The Dune Tyrant | 60 | One Step Beyond |
| Foes | Buried Twice | Slay The Marrow King | 60 | One Step Beyond |
| Foes | Wound Down | Slay The Grand Automaton | 60 | One Step Beyond |
| Foes | Strings Cut | Slay The String Master | 60 | One Step Beyond |
| Foes | Still Hungry | Slay The Star Eater | 60 | One Step Beyond |
| Foes | Seven Years | Slay The Mirror Queen | 60 | One Step Beyond |
| Foes | Silence in the Comb | Slay The Hive Mother | 60 | One Step Beyond |
| Foes | His Watch Is Over | Slay The First Knight | 200 | One Step Beyond |
| Foes | Thief Taker | Catch 5 gold thieves | 60 | |
| Foes | Sea of Blades | Slay 60,000 foes | 600 | Endless Blade |
| Foes | Giant Harvest | Slay 60 mini bosses | 200 | Giant Slayer |
| Foes | Lordless | Slay 40 stage bosses | 300 | Warden's End |
| Skill | Smoke and Air | Make 300 perfect evades | 150 | Untouchable |
| Skill | Headsman | Execute 600 foes | 150 | Executioner |
| Skill | Read Like a Book | Counter 300 blows | 150 | Turned Aside |
| Skill | Shield Eater | Break 1,500 foes | 150 | Shattered Guard |
| Skill | Untouched | Make 20 perfect evades in one run | 120 | |
| Skill | Red Hour | Execute 40 foes in one run | 120 | |
| Skill | Storm Chaser | See 10 rift events through | 60 | |
| Skill | Weathered | See 80 rift events through | 250 | Storm Chaser |
| Skill | Use What Is There | Strike 60 stage devices | 100 | |
| Coins | Dragon Hoard | Bank 15,000 coins from runs | 300 | Treasury |
| Coins | Fully Dressed | Buy 50 levels in the Armory | 250 | Outfitted |
| Coins | Nine Blades | Unlock 7 heroes with coins | 400 | New Blood |

The trials are built from the roster: `src/constants/achievements.ts` adds one for every hero in `CHARACTERS`, with the id `trial-<id>` and the same reward.
Since waves stream their quota of foes (`docs/growth-design.md`), a full clear slays about 620 foes where it slew about 190, so the two larger kill goals went up from 1,000 and 5,000 to 3,000 and 15,000 to stay about as far off in runs.
They keep their ids, `kills-1000` and `kills-5000`, so saves that earned them keep them.
The 82 shared achievements pay 15,370 coins and each hero's trial 40, so the page lists 91 achievements that together pay 15,730 coins.
The achievements added in 3.0 are in `src/constants/feats/`, one file a group.

## A hero's own achievements

A hero adds its own achievements in `CharacterDef.achievements`, in its `src/heroes/<id>/character.ts` (`docs/hero-module.md`, "Achievements").
`ACHIEVEMENTS` in `src/constants/achievements.ts` gathers them from every hero in the roster, after the shared Skill achievements.
Each names its group and has a goal on one of the hero's own stats:

```ts
{ id: "<id>-<name>", name: "...", text: "As <Name>, ...", group: "Skill", goal: { kind: "hero", stat: "<id>.<stat>", need: 30 }, reward: 60 }
```

The hero's kit counts the stat with `feat`:

- `feat({ kind: "heroCount", stat: "<id>.<stat>", add: 1 })` adds to a lifetime count.
- `feat({ kind: "heroBest", stat: "<id>.<stat>", value: n })` keeps the best value ever reached, for a goal met within one run or one move.

Every achievement id starts with `<id>-` and every hero stat with `<id>.`, so two heroes never share one.
The stats are saved with the player's other tracked stats, under `tracked.hero`.
Every hero's list is empty in 2.0; the 1.x heroes' own achievements went with their kits.

## Adding a hero

The roster is fixed at nine heroes, and each one's price is set (`docs/hero-module.md`).
A hero in the roster gets its trial with no further step.
When a hero adds its own achievements, add their rows to the list above and update the count and the total.
