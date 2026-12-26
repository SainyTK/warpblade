# Meta progress: gold and the Armory

A run is a roguelite run: level, class, picks and techniques start over each time.
Gold is what a run leaves behind, with its kill counts, goal progress and Class Mastery (`docs/unlocks.md`, `docs/growth-design.md`).
Gold is banked when the run ends, cleared, lost, restarted or quit, and spent in the Armory, on heroes and on Hyper stages.
The code and the save still call gold coins.

## Gold

Every slain foe drops gold: a minion's base share of its wave (`COIN_DROP`, `coinShare`), an elite twice its base, a mini boss and a boss their full count.
Every foe drops a quarter more on top (`COIN_BONUS`) and Lodestone another quarter; Greed and Curse then multiply the drop by 10% per level, and a fraction left over is a chance at one more coin.
In a stage, gold per foe is x0.4 of the wave-mode drop (`FOE_BAND.goldShare`), times the stage twist and x2 on a Hyper stage.
Gold pops out of the foe, bounces, and is picked up by touch; after 0.4 seconds within 150 px of the hero, or 1.3 seconds farther off, it speeds up toward the hero; with Lodestone it always starts after 0.2 seconds.

A full clear earns 380 (Sunlit Ruins) to 670 (Moonlit Ruins) gold, and a run that falls in the opening act about 40 to 130.

## Run end

When the hero falls or the stage is cleared, the run's gold is banked and the stage result screen opens: grade, time ("Cleared in" for a cleared stage, "Held for" when the crystal shattered), level, foes and damage with the best run beside each, the gold, the bank and what the run unlocked, the Mastery gained, the next goals with this run's progress, and the sources of damage.
A fallen run keeps its gold, kill counts and goal progress, and gives no stage-clear reward.
Play again replays the stage, Choose stage opens the stage screen, Main menu goes home and Armory opens the Armory.

## The Armory

The Armory is on the start menu and the result screen.
An item appears there once its unlock goal is met (`docs/unlocks.md`), then costs gold.
Bought levels apply at the start of every run.

- Price: the first price times the level being bought, raised 5% for every Armory level already owned, rounded to 5 (`nextPrice` in `src/utils/armory.ts`, `PRICE_RISE_PER_PURCHASE`).
  So every purchase raises every other price a little.
- Refund all gives back every coin paid for the levels owned and empties the Armory, so the next purchases are cheap again.
  Unlocks bought with gold (heroes, Hyper stages) are kept.
- An item bought can be switched off and on again at any time: its row's On or Off chip, or A and D on the row.
  A switched-off item does nothing in runs and still counts as bought.

| Item | Per level | Levels | Prices with nothing else owned |
| --- | --- | --- | --- |
| Vitality | Max HP +10 | 3 | 60, 120, 180 |
| Honed Edge | Attack damage +1 | 3 | 90, 180, 270 |
| Breaker | Heavies deal 6% more | 3 | 90, 180, 270 |
| Wellspring | Max Energy +10 | 3 | 50, 100, 150 |
| Precision | Crit chance +2% | 3 | 70, 140, 210 |
| Light Boots | Move speed +3% | 3 | 50, 100, 150 |
| Endurance | Evades come back 10% faster | 3 | 50, 100, 150 |
| Reroll | One more reroll every run | 3 | 60, 120, 180 |
| Skip | One more skip every run | 3 | 40, 80, 120 |
| Banish | One more banish every run | 2 | 80, 160 |
| Lodestone | Gold flies to the hero at once, foes drop a quarter more | 1 | 100 |
| Aftershock | Every evade sends a shockwave of 0.8x attack damage that briefly stuns foes | 1 | 250 |
| Greed | Foes drop 10% more gold | 3 | 120, 240, 360 |
| Growth | Experience +5% | 3 | 120, 240, 360 |
| Curse | Foes +10% HP and damage, +10% gold, +5% experience | 5 | 50, 100, 150, 200, 250 |
| Kindled | Starts every run with 15 more Energy | 2 | 50, 100 |
| Ember Heart | Blows fill Burst 6% faster | 3 | 80, 160, 240 |
| Steady Hands | The moment for a perfect evade is 10% longer | 3 | 80, 160, 240 |
| Padded Mail | The hero takes 3% less damage | 3 | 90, 180, 270 |
| Rank Keeper | Rank falls 10% slower | 3 | 70, 140, 210 |
| Keen Finish | Executions heal 1% more HP | 3 | 90, 180, 270 |
| Long Break | Broken foes stay open 8% longer | 3 | 90, 180, 270 |
| Wide Hand | Technique picks show a fourth card | 1 | 400 |
| Crystal Lens | The Crystal Surge charges 10% faster | 3 | 80, 160, 240 |
| Crystal Bell | The Warp crystal has 6% more HP | 3 | 90, 180, 270 |
| Quick Rise | The hero stands up 8% sooner after a fall | 3 | 60, 120, 180 |
| Treasure Nose | Elites leave chests 15% more often | 2 | 140, 280 |
| Patron | Classes earn 8% more Mastery | 3 | 110, 220, 330 |
| Star Chart | One more rift event in every stage | 1 | 300 |
| Vow Keeper | Vows pay a tenth more | 3 | 100, 200, 300 |

The data is `ARMORY_ITEMS` in `src/constants/armory.ts`; tuning for the gear is `src/constants/armoryTuning.ts`.
Every run starts with 2 rerolls, 2 skips and 1 banish before the Armory (`PICK_TOOLS`).
Head Start was removed: with a level 1 to 99 stage it only skipped the first picks (stages now run to level 30).

### Power

Stats are flat and added to the hero's base before the level growth multiplies them, so they keep their share all run.
A full Armory gives a hero with 10 attack damage +30% damage from Honed Edge, heavies another +18% from Breaker, about +4% more from Precision's +6% crit (crits deal 1.6x), and +30% HP from Vitality.
Curse takes some of that back by design.

### Curse, Greed and Growth

The run reads one set of rates (`runRates()` in `src/store/meta.ts`), which Vows, Pacts and an Expedition's depth also change (`docs/growth-design.md`, "Run rates"):

- Heavies: the engine multiplies heavy blows by `runRates().heavy` (Breaker).
- Evades: the engine divides the evade recharge by `runRates().evade` (Endurance).
- Gold: `dropCoins` multiplies the drop by Greed's and Curse's shares.
- Experience: `earnXp` multiplies by Growth's and Curse's shares.
- Foes: Curse multiplies HP and damage, through `stageMods` in a stage and `makeEnemy` in wave mode.

In a co-op room the host's Curse applies to everyone, and each player's Greed and Growth to that player.

## Hero unlocks and Hyper stages

Kael and Cerise are free.
The other seven cost 300 (Aldric), 400 (Vesper), 550 (Saya), 750 (Yun), 1,000 (Brynn), 1,350 (Zafir) and 1,800 (Calder), 6,150 gold in all, once each hero's goal is met (`docs/unlocks.md`).
Each price is the hero's `CharacterDef.price`.
A cleared stage's Hyper version is for sale on the stage screen for 150, 300, 450, 600 or 900 gold by tier (`HYPER_PRICE`); a stage on the far side costs 1,100.

## Every Armory item helps every hero

The Armory is shared by every hero, and no item names a hero or a hero's own move.
A kit keeps these promises, so every item works for it on day one:

- Damage comes from `progress.stats.ad` (Honed Edge, Aftershock), and every blow goes through `dealDamage`, which rolls `progress.stats.crit` (Precision).
- Heavies count as heavy blows (`BlowKind` "heavy"), so Breaker applies.
- Skills spend Energy up to `progress.stats.energy` (Wellspring).
- Evades go through the shared evade, which reads Endurance and fires Aftershock.
- Walking uses `progress.stats.move` through the shared walk (Light Boots).
- Blows on the hero go through the shared hurt, so Vitality's HP applies.
- Gold, experience, foes and the pick tools live in shared code and need nothing from the kit (Lodestone, Greed, Growth, Curse, Reroll, Skip, Banish).

Beside runs, the first clear of a Daily Rift pays 120 gold and 30 more for each day in a row, up to a week (`src/constants/daily.ts`), and a gold door of an Expedition pays 90 and 15 more a leg.

Item ids are saved, so a renamed item keeps its id: Breaker is `arcana`, Endurance is `lungs` and Aftershock is `warpShock`.

## Saving

Meta progress is saved in local storage under `warpblade-meta-v3` (`src/services/metaStorage.ts`).
The save holds the bank, the Armory levels (`owned`), the gold paid for them (`spentOnOwned`), the items switched off (`switchedOff`), the achievements and tracked stats, the unlock ids found, the classes, techniques and ascensions held at least once (`seen`), Class Mastery points (`mastery`, by "hero/class") and each hero's start class (`startForms`).
`parseMeta` in `src/utils/metaSave.ts` keeps only known items within their level limits, known achievements, unlocks and Codex ids, and start classes of known classes.
`src/store/meta.ts` is the one owner of the save and writes it on every change; `src/store/mastery.ts` and `src/store/seen.ts` read and write through it.

When no `warpblade-meta-v3` save exists, the 1.x save under `warpblade-meta-v2` is carried over and the old key is left untouched (`upgradeMetaV2` in `src/utils/legacyMeta.ts`).
Its gold, Armory levels, heroes, stages, Hyper stages, achievements that still exist and tracked stats carry over.
Skill unlocks, recipes, Fusions and jobs are gone; gold paid for skills (150 and 300 per hero, `LEGACY_SKILL_PRICES` in `src/constants/legacyShop.ts`) comes back as gold.

With no `warpblade-meta-v2` save either, a 0.14.2 save under `warpblade-meta-v1` goes through `upgradeLegacyMeta` first and then the same step.
Its coins, achievements, tracked stats and bought heroes carry over.
Shop levels of items the Armory still has are kept up to the Armory's level limit, and those items count as unlocked.
Every other level, and every item the Armory no longer has (Head Start, Last Light), comes back as the coins it cost in 0.14.2 (`LEGACY_SHOP_PRICES`).
A hero bought before 0.11.0 that left the roster also comes back as its price.
