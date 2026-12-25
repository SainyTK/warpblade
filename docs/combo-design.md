# The duel

This is how a fight works in Warpblade 2.0 from the foe's side: what a foe shows before it strikes, how it answers a hero who presses it, how it breaks, how the stage feeds it, and how the simulator checks that all of it holds.
The hero's side (strings, Core, Skill, Burst, rank) is described in `docs/hero-module.md`.
The owner's complaint that started it was that pressing J fast won every fight.

## Tells

Every foe attack shows its colour the moment its wind-up starts: a ring around the foe and a star over it, in gold or red (`src/scene/drawDuel.ts`, colours in `DUEL_INK`).
Gold can be answered: the hero's own counter turns it back, and a heavy that lands during it crushes the foe.
Red cannot be stopped: the hero has to get out of the way.

A tell lasts from the wind-up to the end of the attack, so the player reads one shape for the whole move.
The rule lives in `src/combat/duel/tell.ts` and runs after the foe's own step each frame, so a tell opens in the same frame as the state that starts it.
Each kind names its attacks in its `duel` profile (`FoeDuel` in `src/game/enemies/kinds/kind.ts`):

- `attacks` maps the state an attack starts in to its colour, for example `{ wind: "gold", charge: "red" }`.
- `pick` decides the colour from the foe itself where one state starts more than one attack, for example the Sunscale Basilisk, whose `wind` is a gold bite or a red gaze or tail lash.
- A state the kind leaves out never opens a tell: summons, wards, hops back to a perch, glides into position.
- `"count"` keeps the old rule, one red in every few attacks by role (`RED_EVERY`), for a foe whose one attack could be either.

Red is for what a player would expect not to stop: a big foe's signature, a charge by something huge, a slam from above, a beam, a bolt from the sky.
Gold is for blades, claws, bites, lunges and thrown things.
Big fights add their own red: a mini boss signature holds a red tell through its telegraph, and each beat of a boss script holds red until its strike ends (`holdTell`).

A shot carries the colour of the tell its foe showed when it was made, and an effect that spawns another passes its colour on (`src/game/foeFx.ts`).
The blow takes that colour, so a red beam stays red when it lands.
Red effects wear a thin red edge in the foe effect layer so the player can read a shot in flight (`drawRedShots`).
A foe's body that touches the hero with no tell showing does no harm, and that holds at the crystal too.

## Roles

Every kind has a role, and the role sets its numbers.

| Role | What the player does | Quick blows before it steels | Break bar | Hits to fell |
| --- | --- | --- | --- | --- |
| fodder (the stage's first step) | sweeps crowds | never steels | none | 1.6 |
| fighter | steels, strikes back, is crushed | 3 | 3 | 6 |
| guard | needs a heavy or its back | 4 | 4 | 7 |
| brute | red blows, two exchanges | 3 | 5 | 11 |
| flyer | needs the air | never steels | 2 | 4 |
| caster | worth reaching first, fragile | never steels | 2 | 4 |
| elite | three or four exchanges | 4 | 8 | 20 |
| mini boss, boss | their own fight | 6 | 14, 18 | by fight length |

"Hits to fell" is in units of one quick blow from a hero on the level band (`ROLE_HITS` in `src/constants/stageArc.ts`).
Fodder keeps coming all run: the ladder deals the first step's foes beside the three newest steps (`FODDER_PICK`).
The swarm that tears in at 70% of the stage brings older foes at 60% of their HP (`SWARM_TOUGHNESS`), so it is dangerous by numbers and quick to cut through.

## Pressure, steel and breaks

A foe that is not fodder, a flyer or a caster counts the quick blows it takes in a row.
At its limit it steels: it shines gold, stops flinching, takes 35% from quick blows and strikes back.
In the first minute only one foe on each side of the hero may be steeled, and two after that (`STEEL.lonelyUntil`, `STEEL.mostASide`), so a crowd never answers at once.
A heavy, a skill or a Core move relieves the count, and one that lands on a steeled foe crushes it.

Quick blows never move a break bar.
Heavies take 1, enders 2, crushes 2 more, counters 3.
At zero a foe is Broken: 2.8 s for a minion, 4 s for a big foe, taking half as much again.
K beside a Broken foe executes it, and one execution spends the window (`spendBroken`), so a big foe gives one `EXECUTE.bigPower` blow per break.
During a boss script's OPEN window the break bar takes twice as much (`BREAK_BAR.openShare`).
An execution heals 3.5% of the hero's HP.

## How often foes ask

Only five minions hunt the hero at once, chosen by who is already on the hero and then by distance (`HUNT.most`).
A foe the hero strikes always hunts, so any blow pulls a besieger off the crystal.
Of the hunters, two may attack at a time until 30% of the stage and three after, granted 0.45 to 0.85 s apart (`FORMATION.turnsByShare`, `grantGap`).
Cooldowns run 1.6 times as fast while a foe is engaged (`FORMATION.coolPace`).
Wind-ups no longer shorten with the wave, so a player can learn a foe's timing.
The bench counts attacks begun within 80 px of the hero: 25 to 45 a minute before 2:00 and 30 to 40 after for a good player.

## The crystal

The crystal takes little from foes while its hero stands near: 5% of a blow, at most 1.5 blows a second (`CRYSTAL.guarded`).
While the hero is more than 380 px away, beyond where a boss fight is fought, it takes 20%, at most 3 a second (`CRYSTAL.heroAway`).
While the hero is down it takes 40%, at most 6 a second, and every besieger may attack (`CRYSTAL.heroDown`, `FORMATION.turnsAtCrystalAlone`).
A fall keeps the hero down for 6 s, growing by 1.35 with each fall up to 16 s (`REVIVE`).
So a player who keeps falling loses the stage, and a player who fights well near the crystal keeps it.
A besieger's wind-up on the crystal rings a chime and lights the crystal pointer at the screen edge, so a siege is seen before it hurts.

## The curve

A hero's attack grows by 1.085 a level, rank multiplies damage by up to 1.6, and techniques and class add about half again.
`EXPECTED_HERO_DAMAGE` follows that: 1 at level 1, 1.93 at 5, 3.13 at 10, 5.06 at 15, 8.14 at 20, 13 at 25 and 20.8 at 30.
A foe's HP is its role's hits times `FOE_HIT` (9) times that at the level it spawns, so a fighter takes about a string and an ender all run.
Foe blows deal 2.5 times their old values (`FOE_BAND.damage`), growing 3.4% a level against the hero's 2.2% HP a level.
No single blow takes more than 30% of the hero's HP (`HEAVIEST_BLOW`), so a few answered tells decide a fall and no one hit does.
Every stage plays at the Sunlit Ruins' foe strength, and only its twist sets it apart (the table is in `docs/growth-design.md`).
A mini boss is built for a 35 to 50 s fight and a boss for 50 to 80 s (`TIME_TO_KILL`, `FIGHT_PACE`).
The thinker measured 35 to 49 s for mini bosses and 56 s for bosses.

## The tell check

`node tools/sim/tells/cli.ts` stands a hero still under open sky and plays every foe of the ten stages, the older kinds and every mini boss and boss in its own fight for 30 s each.
It lists, for each foe, the shortest time from a tell to its first blow by colour, blows that came with no tell, tells that ended with no blow, and blows in the wrong colour.
A gold blow must come at least 0.35 s after its tell and a red one 0.5 s.
`--all` prints every foe, `--only <name>` one.

The final run: 131 foes, no blow lands early, no blow comes without a tell, and no blow has the wrong colour.
19 foes still show a tell that ended with no blow on a standing hero.
Most are big fights whose script zones pass over or beside a still hero by design, or volleys aimed to the side; the rest are single whiffs (Sporepuff, Hoarwraith's wail, Anvil Hulk's quake at the edge of its reach).

## The simulator and its targets

`node tools/sim/cli.ts --hero kael --form base --stage prologue --bot thinker --seed 1 --brief` plays one stage.
`node tools/sim/bench/cli.ts --stages prologue,citadel --forms base,riftdancer,prism --bots mash,casual,thinker --seeds 1-3` runs bots, classes, stages and seeds in up to six worker processes and prints one table.
Runs queue for the machine's six simulation slots (`tools/sim/slots.ts`).

The bots:

- `idle` does nothing and `flee` runs from the nearest foe. Both must lose the crystal early.
- `mash` walks at the nearest foe and presses J. It must never clear, and must lose the crystal before 2:30 on average.
- `casual` reacts in 0.3 s, answers 60% of tells rightly and misreads half of the rest, uses enders and forgets half its executions. Target: 35 to 55% clears on the first stage, fewer later.
- `thinker` reacts in 0.17 s, answers every tell, crushes steel and executes. Target: 75 to 90% clears with 0 to 3 falls.
- Both players go back to the crystal when it is struck, and learn each foe's timing from the blows that land.

The tables come from the release build, each class played by its own bot, on seeds that no tuning used.
The first stage ran three times a class and each later stage twice, 378 runs in all.
Mash ran twice a class on the first stage and once on each later one, 216 runs.

| Class | First stage | Falls there | Later stages | Falls there | Mash lost the first at |
| --- | --- | --- | --- | --- | --- |
| Kael, Rift Dancer | 100% | 2.0 | 100% | 1.5 | 1:40 |
| Kael, Prism Knight | 100% | 1.3 | 61% | 3.4 | 2:03 |
| Cerise, Rose Maestra | 100% | 3.0 | 100% | 2.6 | 1:54 |
| Cerise, Crimson Champion | 67% | 0.7 | 72% | 2.6 | 1:53 |
| Aldric, Lightwarden | 100% | 0.0 | 100% | 1.8 | 2:03 |
| Aldric, Oathbreaker | 100% | 0.3 | 100% | 0.6 | 1:45 |
| Vesper, Eclipse Dancer | 100% | 1.3 | 78% | 2.2 | 1:20 |
| Vesper, Nightshade | 100% | 1.7 | 61% | 2.8 | 1:20 |
| Saya, Petalblade | 100% | 1.7 | 100% | 1.2 | 1:37 |
| Saya, Storm Ronin | 100% | 0.7 | 94% | 1.4 | 1:36 |
| Yun, Sword Immortal | 100% | 1.3 | 83% | 1.9 | 1:34 |
| Yun, Mirror Sage | 100% | 1.0 | 100% | 1.4 | 2:04 |
| Brynn, Earthshaker | 100% | 0.7 | 100% | 2.0 | 1:56 |
| Brynn, Blood Berserker | 100% | 0.0 | 100% | 0.2 | 1:38 |
| Zafir, Sandcaller | 100% | 1.0 | 89% | 2.6 | 2:39 |
| Zafir, Mirage Dancer | 100% | 2.0 | 72% | 3.2 | 1:46 |
| Calder, Siege Gunner | 100% | 2.7 | 50% | 4.5 | 1:55 |
| Calder, Deadeye | 100% | 1.0 | 61% | 3.4 | 1:50 |

| Stage | Good play clears | Falls | Classes that lost both runs | Mash lost by |
| --- | --- | --- | --- | --- |
| Storm Marsh | 92% | 1.9 | none | 2:58 |
| Cinder Foundry | 72% | 3.0 | Nightshade, Sword Immortal | 2:12 |
| Frostglass Caverns | 94% | 1.4 | none | 2:27 |
| Thunderhead Skyway | 81% | 2.2 | Siege Gunner, Deadeye | 2:53 |
| Drowned Archive | 92% | 1.7 | Eclipse Dancer | 2:56 |
| Moonlit Ruins | 89% | 1.8 | none | 2:55 |
| Veil Spires | 64% | 2.9 | Prism Knight, Crimson Champion, Nightshade, Mirage Dancer, Siege Gunner, Deadeye | 2:01 |
| Blightroot Hollow | 89% | 2.9 | none | 2:14 |
| Abyss Citadel | 89% | 1.6 | Prism Knight | 2:40 |

Mash loses every run on every stage.
On the Sunlit Ruins the 27 classes lose at 1:20 to 2:39 on average, and no run on a later stage lasted past 2:58.
Good play clears 98% of first-stage runs and 85% of later ones.
The stages share one foe strength, so the clear rate follows each stage's twist and foes; the Veil Spires are the hardest, with three times the elites.
A fall costs the crystal about a fifth of its HP, so a fifth fall usually loses the stage.
The casual bot clears 87% of first-stage runs, above its 35 to 55% target.
On the Storm Marsh, the Frostglass Caverns, the Veil Spires and the Abyss Citadel together it clears 61%, where each hero's own bot clears 85%.
A base class that never advances may lose later stages; no real run stays in it.
