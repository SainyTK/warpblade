# Growth design

How a run grows in Warpblade 2.0: a class at level 8, techniques between, an ascension at level 22, and Class Mastery kept between runs.
The design behind it is the 2.0 rework (`rework-2.0.md` in the owner's notes); this file is the contract between the parts of the build.
Numbers here are starting values; balance changes them in the constants files and updates this file when the shape changes.

## Words

- **Class**: a hero's base class or one of its two advanced classes (`FormDef` in `src/types/form.ts`).
  A class has its own costume, its own kit (Core, strings, Skill) and its own HP share (`FormDef.stats.hp`).
- **Technique**: a pick that changes one named move, in two ranks (`TechniqueDef`).
  A technique without a `form` can be held in every class of its hero; one with a `form` belongs to that class.
  A `secret` technique opens at Class Mastery 2, and one that is also `deep` at Class Mastery 6.
- **Keystone**: a technique with `needs`, two others that must both be held before it is dealt.
- **Ascension**: one of the four rule changes of an advanced class, taken at level 22 (`AscensionDef`).
- **Card**: one choice in a pick: a technique at its next rank, a class, an ascension, or a rest.
- **Build**: the techniques, ascension and pick tools a hero holds in a run (`progress.build`, `src/types/build.ts`); it resets with the run.
- **Chest**: dropped by mini bosses, bosses and some elites; it raises one held technique to rank 2.
- **Source**: what dealt a hit, for the end of run screen: `attacks`, `heavies`, `core`, `skill`, `burst` and `executions` (`HERO_SOURCES`, `SOURCE_OF_BLOW` in `src/constants/damageSources.ts`).
- **Vow**: a handicap sworn on the stage screen that pays more gold and Mastery (`VowDef` in `src/types/bond.ts`).
- **Pact**: a gift with a cost, made on an Expedition and held until it ends (`PactDef`).
- **Class Mastery**: points kept between runs for each hero and class, in ten ranks (`MASTERY` in `src/constants/growth.ts`).

Kits read a run's techniques through `tech(id)` and its ascension through `ascended(id)` from `src/combat`; growth only deals the cards and writes `progress.build`.

## Picks

The levels that give a choice are `PICK_SCHEDULE` in `src/constants/growth.ts`: techniques at 3, 5, 10, 12, 14, 16, 18, 20, 25 and 28, the class at 8 and the ascension at 22.
`picksBetween` in `src/utils/cardSupply.ts` turns a level up into the kinds it owes, and `progress.picks` holds them, oldest first.

- A technique pick deals three cards from `techniquesOf(hero, class)`, by weight and never the same technique twice (`dealTechniques` in `src/utils/cards.ts`).
  A technique not held is dealt at rank 1, weight `CARD_WEIGHT.fresh` (10) or `CARD_WEIGHT.ownClass` (13) when it belongs to the class; a held one at rank 1 is dealt at rank 2, weight `CARD_WEIGHT.second` (16), and a keystone whose two techniques are held has weight `CARD_WEIGHT.keystone` (34).
  Banished techniques and techniques at rank 2 are left out, and secrets only show at Class Mastery 2 or 6 (`secretOpen` and `deepOpen` in `src/store/mastery.ts`).
  A class has 24 techniques to draw from and a run ten picks, so two runs in one class rarely end the same.
  The hand is three cards, two under the Vow Few Words and four with Wide Hand or Scholar (`CARDS_SHOWN`).
  With fewer techniques left than cards, one rest card fills the hand: HP +50% and Energy filled (`REST`).
- The class pick shows both advanced classes on a full-screen choice.
  Taking one calls `takeForm(id)` (the class-up blast in the world), refills HP, shows the class name as a banner and closes the screen at once so the blast is seen.
- The ascension pick shows three of the class's four ascensions with the same weight; taking one sets `progress.build.ascension` and calls `ascend()`.
- A run that starts in a class (Mastery 3) turns its class pick into a technique pick, and an ascension pick in the base class does the same (`pickKindOf`).
- Reroll, skip and banish work on technique picks only: reroll deals three new cards without the ones shown, skip spends the pick for nothing, banish removes a technique from the run and deals again.
  Every run starts with 2 rerolls, 2 skips and 1 banish (`PICK_TOOLS`), plus the Armory's and Hyper rewards.
- In a stage the cards open 0.35 s after a level up that gives a pick, and when a big foe falls; a stage mentor's cards can be put away with Leave.

## Level growth

- Attack damage grows by x1.085 and HP by x1.022 per level, compounding (`LEVEL_GROWTH`), and HP is multiplied by the class's `stats.hp`.
  The engine applies the class's `stats.attack` and `stats.speed` itself (`computeStats` in `src/utils/stats.ts`).
- A level up restores 25% of max HP for each level gained (`LEVEL_UP_RESTORE`).
- Armory stats are flat and added to the hero's base; Heart and Mana Shards add on top.

## Heart Shards and Mana Shards

`SHARD_GAIN`, `SHARD_DROP` and `SHARD_MOTION` in `src/constants/vitals.ts`, the drops in `src/game/shards.ts`.

- A Heart Shard adds 3 max HP for the run; a Mana Shard adds 2 max Energy (`withShards` in `src/utils/shards.ts`). The new room fills at once.
- Every boss and mini boss drops one of each.
- An elite drops each kind with a 10% chance; any other foe with a 0.15% chance. Training drops none.
- Shards pop out, fall and bounce, and are picked up by touch. Any left lying fly to the nearest standing hero after 7 seconds, so none is lost.
- Picking one up shows a banner ("Heart Shard +3 max HP", with the player's tag in a room), a ring and a burst in the shard's colour, and the bar flashes.
  While a mini boss or boss stands, the pickup shows a cue over the hero ("+3 MAX HP") in place of the banner.
- The HP and Energy bars start at 60% of their width and grow to full as shards come in: full at 36 Heart Shards and 21 Mana Shards (`VITAL_BAR`).
- The shard counts live in `progress`, so each player in a room keeps their own.

Tuning: in a crystal defense the sure shards come from the mini boss and the boss on the clock.
The rest come from elites: the elite called at 16% of the stage (0:48), every third foe from the East (`SIDE_STYLE`), and every foe at the stage's own elite rate (`eliteEvery` in its modifiers), so stages with more elites give more shards.

## Stage arc: crystal defense, level 1 to 30 in 5 minutes

Owner decision of 28 November 2026: a stage is a defense of the Warp crystal at its center, replacing the road of areas, packs, rooms and Rift Surges.
Since 29 November 2026 it lasts 5 minutes (`DEFENSE_SECONDS`, 300), with the same foes as the first 10 minute stage coming twice as fast.
Every clock anchor is a share of the stage, from 0 at the start to 1 when the clock runs out (`shareAt` and `secondsAt` in `src/utils/defenseClock.ts`), so the stage length is one number.
Times below give the share and the clock time at 5 minutes.
The level, picks, class, techniques and run stats reset when a stage starts.
Since 3 December 2026 the hero level stops at 30 (`MAX_LEVEL`).
Every table keyed by level was moved from the old 1 to 99 scale by the same line, level 30 for 99, so a foe at a given moment of the clock is as strong as before.
The data is `src/constants/defense.ts`; the pure clock maths is `src/utils/defenseClock.ts`; the run is `src/game/adventure/`.

### Field and crystal

The field is the middle of the stage's first area (`StageDef.areas[0]`), cropped to 440 px on each side of the crystal (`FIELD`, `cropOf` in `src/stages/geometry.ts`), so every field is 880 px wide.
The ledges that fit stay: a ledge that would cover the crystal or a Rift gate goes, one that only just reaches a gate moves inward, and a stage left with ledges on one side gets them mirrored on the other (`buildField`).
The stage hazards move with the crop, and floor hazards keep clear of the crystal and the gates.
Walls, spikes, the exit and the mentor are gone.
The crystal stands at the center with 370 HP on every stage (`CRYSTAL`).
The run is lost when it shatters, and cleared when the stage boss falls or the clock reaches 0 with it standing, whether or not the boss still stands.

Every foe goes for the crystal unless a standing hero is within its hunt range (185 px for minions, 190 for mini bosses, 240 for bosses, `HERO_HUNT_RANGE`), and a foe that has started to hunt keeps on to 1.25 times that range (`HUNT`).
A foe struck by a hero turns on the hero for 4 s from as far as 340 px (`provoke` in `src/game/adventure/hunt.ts`).
A resting minion far from both the crystal and the hero moves faster, at up to 230 px a second, and slows to its own pace over the last 54 px (`MARCH`).
A foe that goes for the crystal runs its own behaviour with the hero's position swapped for the crystal's (`actOnFoe` in `crystal.ts`), so every foe kind besieges it without its own code.
Its shots do the same while the hero is more than 90 px from the crystal (`actOnShot`); a hero nearer than that can take or block them.

Only blows and shots harm the crystal: each lands at 28% of its damage to a hero, at most 7.5 HP, at most once a second per foe and at most three a second in all.
Any blow past those three glances off a ward with no damage: a blue three-facet arc on the side of the blow with three flecks drifting out, for 0.25 s (`CRYSTAL_WARD`, `drawCrystalWard` in `src/scene/drawCrystal.ts`).
A blow that lands flashes and rocks the crystal, throws shards and sparks from the side it came from and rings.

### Rift gates

Each open West or East side has a Rift gate 108 px from the field's edge (`RIFT_GATE`, `src/game/adventure/gates.ts`), and that side's packs come out of it.
A gate is a foe kind (`riftgate`) that never moves or attacks, so every blow and skill hits it, and it has its own HP bar.
It does not count toward the alive cap, and skills that seek a foe pass over it.
Its HP is 45 hits at the clock's level, which came to 5 to 25 blows of the skilled bot.
It brightens as a pack comes through, cracks as it takes damage and loses the tops of its stones near the end.
Breaking it silences its side until the next wave, mends 8% of the crystal, charges 8% of a Crystal Surge and gives the experience of 1.2% of the clock.
When no other side is open, the next wave comes 1.5 s later and takes another side if it can.
In the last front a silenced side opens again when it surges, and the swarm opens both.

### Crystal Surge

Each foe that falls charges the crystal by 0.35%, an elite by 1.5% and a broken gate by 8% (`SURGE`, `src/game/adventure/surge.ts`), so it fills about every 45 s.
The crystal shows its charge as up to six orbiting shards and a stronger light, and a key prompt floats over it when it is full.
A hero on the ground within 28 px of a full crystal presses Down to release it.
The wave runs 230 px to each side, deals 90% of a minion's max HP or 22% of an elite's before the hero's multipliers, launches them, and mends 15% of the crystal.
Mini bosses, bosses and gates are untouched.
`crystalWatch()` gives the HUD `charge` (0 to 1), `ready` and `gates` (how many stand).

### The clock

The clock drives the level band, the spawn rate and the sides.
The anchors are `LEVEL_BY_SHARE`, `FOES_PER_HUNDREDTH`, `THIN_FIELD_BY_SHARE`, `ALIVE_CAP_BY_SHARE` and `PACK_SIZE_BY_SHARE`; the table reads them at the level band's anchors and the rate's:

| Share | Clock | Level band | Foes a second | Thin field below | Most foes alive | Pack size |
| --- | --- | --- | --- | --- | --- | --- |
| 0% | 0:00 | 1 | 1.3 | 12 | 14 | 3 |
| 7% | 0:21 | 5.3 | 1.7 | 13 | 15 | 3.1 |
| 20% | 1:00 | 11.1 | 1.7 | 16 | 18 | 3.3 |
| 33% | 1:39 | 15.3 | 1.8 | 18 | 21 | 3.5 |
| 45% | 2:15 | 18.5 | 1.9 | 20 | 23 | 3.8 |
| 70% | 3:30 | 23.8 | 2 | 23 | 26 | 4.4 |
| 80% | 4:00 | 25.9 | 2.1 | 24 | 27 | 4.6 |
| 100% | 5:00 | 30 | 2.3 | 26 | 30 | 5 |

Values between the anchors are linear.
A wide foe takes the room of up to three: one for every 22 px of its width (`FOE_ROOM` in `src/constants/formation.ts`), so a crowd of big foes still reads as single bodies.
The rate counts foes a hundredth of the stage, so a shorter stage brings the same foes faster.
While fewer foes stand than the thin field number, the wait for the next pack runs five times as fast (`THIN_FIELD_HASTE`), so a hero who clears fast is never left alone for long.
Experience follows the clock, so more bodies do not raise the level.
After the called elite or the mini boss falls there is a breather of at least 3 s (`BREATHER_SECONDS`).
The level band is concave: it rises fast early and slows toward the top, since each level costs 30% more experience than the last ("Experience and cards").
While a mini boss or the stage boss stands, packs come at 0.3 of the clock's rate (`BIG_FIGHT_PACE`) and only while fewer than 9 foes stand (`BIG_FIGHT_ALIVE_CAP`), so the field drains and the fight is about the big foe; an elite does neither.

Fronts (`FRONTS`):

| From | Sides | Rule |
| --- | --- | --- |
| 0% (0:00) | West, East | one open at a time, a wave about every 5% (15 s), announced 4 s ahead |
| 35% (1:45) | West, East, Sky | two open at a time, a wave about every 4.2% (12.5 s) |
| 60% (3:00) | all four | all open; about every 3.3% (10 s) a random side surges, sends a pack at once and takes 60% of the packs after it; a surge waits while the field is full |

Owner request, 4 December 2026: the waves must not be predictable.
The first wave of every stage comes from the West and the second from the East (`OPENING_WAVES`), so the hero has to cross the crystal.
Every wave after them takes random sides from its front, the same side again included, and every wave length and gap between surges is the front's share times a random 0.6 to 1.4 (`WAVE_JITTER`).
A wave that draws the sides already open goes on with no banner.
Each stage run draws a fresh seed for its defense (`stageSeed` in `src/services/stageSeed.ts`), so no two runs share a schedule; playtest bot sessions keep the fixed `SEED` so their runs repeat.

Every change of sides, when a new front opens or a wave turns to other sides, is announced 4 s ahead with a "Next from ..." banner, and the side's edge mark blinks pink before it opens and glows red while it is open.
The banners name the sides in short: "Foes from the West", "Next from the West and the East", "Next from the West, the East and the Sky", and "Foes from every side" when all four are open or coming.
Each side has an edge mark of two chevrons (`drawDefenseMarks` in `src/scene/drawDefenseMarks.ts`): the West and East point out at the screen edges, the Sky points down over each sky rift band (the crystal's x plus and minus 185 px), just below the HUD when the HUD sits over the stage, and Below points up from the ground near the crystal (plus and minus 110 px).
A Sky or Below band off screen, or too close to the edge, is drawn at the screen edge 12 px inside the West or East chevrons.

Banners have a priority (`showBanner` in `src/game/banners.ts`): the end of the run ("Crystal held", "The Warp crystal shattered") first, then alarms ("The rifts tear open" and a fallen hero, "Kael has fallen" or "P2 has fallen" in co-op), then threats (the stage name, sides, big foes and enrages), then the build (the class taken, the ascension and shards), then notes ("Level N", sound on or off, the training ground).
Each banner sits centred on a dark plate with a thin crystal rule above and below (`.banner` in `src/ui/hud/hud.css`), wrapping to two lines on a narrow stage, so damage numbers and effects behind it never bury it.
It sits at 24% of the stage's height, or 4 art pixels below the HUD's bottom edge when the HUD sits over the stage and reaches lower, and it ends 2 art pixels above the floating crystal's top, which also clears a standing hero's head (`placeBanner` in `src/ui/hud/bannerPlace.ts`, measured each time a banner shows).
When the room between is short, as late in a run at 640 by 360, the text shrinks a pixel at a time, down to 12 px, until the plate fits.
A higher priority replaces the banner showing at once, and an equal alarm, threat or build banner replaces it once it has shown for 1 s.
An alarm that arrives earlier waits and takes over as soon as the banner showing reaches 1 s, so a fall during the swarm's alarm shows at most 1 s after it.
Any other threat or build banner waits in a queue of at most 3, in order of priority, and a waiting banner older than 4 s is dropped, so a stale side warning never shows after the side has turned.
A note never waits: it shows only when nothing else, or another note, is showing.
So at the start of a stage the stage name shows for 2.2 s and "Foes from the West" follows it.

Each side sends a different kind of pack (`SIDE_STYLE`): the West 1.5 times the pack size from one ladder step back, the East two thirds of the size from the newest steps with every tenth foe an elite, the Sky flyers through rifts 110 to 260 px from the crystal, and Below walkers through rifts 70 to 150 px from it.
On top of that, every 31st foe over the run is an elite: `eliteEvery` (18, or the stage twist's own) times 1.7 (`PACK_ELITE.spacing`).

### The swarm

At 70% (3:30) the rifts tear open (`SWARM`): a "The rifts tear open" banner, a screen shake and a roar.
Packs of the ladder's older, weaker foes, two steps back, pour out of the West and East gates every 0.12 s until 34 foes stand (x1.5 in a room).
The packs keep their side's size and elites, and the normal packs wait while the swarm pours.
Both gates open for it, so the swarm has to cross the field to reach the crystal, and breaking both gates ends it.
The swarm carries 5% of the stage's band experience on top of the clock's (the band's experience from 70% to 75%), shared over its packs by size.
Once 34 stand, spawning returns to the clock's packs.
The swarm leaves the fronts as they are, so every side keeps sending its packs after it.

Big foes come at fixed shares of the stage (`BIG_FOE_CALLS`) at 240 to 280 px from the crystal: an elite at 16% (0:48), the mini boss at 30% (1:30) and the stage boss at 75% (3:45).
A mini boss or boss waits for an earlier boss fight to end; an elite never holds the next call.
When the stage boss falls, after its finale card, or when the clock runs out, the field clears and the stage counts as cleared; no cards open after the boss, and The Unblinking no longer appears.

### Revives

A fallen hero stands up at the crystal with full HP and 2 s of guard after 6 x 1.35^falls seconds, at most 16 (`REVIVE`): 6, 8.1, 10.9, 14.8, then 16.
The countdown shows over the fallen hero.
Falls count per player in co-op.

### Experience and cards

In a stage each level costs 30% more experience than the last: `XP_CURVE` is `15 x 1.3^(level - 1)`, rounded, so level 1 costs 15, level 15 costs 589 and level 29 costs 23,139.
Each pack carries the experience from the level band at the end of the last pack to the band at the time the next pack is due (`bandXp` in `src/utils/stageArc.ts`).
`xpBudget` shares it over the pack's foes in proportion to their strength (`foeStrength`: the hits a hero on the band needs to fell the foe), so elites and foes from newer ladder steps give more.
A hero who kills everything follows the level band; foes left alive leave the hero behind it.
A big foe adds the band's experience over a share of the clock (`BIG_FOE_XP_SHARE`): 2% (6 s) for an elite, 4.2% (12.5 s) for the mini boss and 6.7% (20 s) for the boss.
The swarm adds 5% of the clock's experience on top ("The swarm").
Summoned adds give a tenth of a level each times their share (`FOE_BAND.summonXpOfLevel`).
Cards open 0.35 s after a level up that gives a pick (`PICK_DELAY_SECONDS`), and after a big foe falls ("Picks").
A level up that gives a pick shows the "Level N" banner when no other banner is showing, a chime, a light and a burst of particles; any other level up shows only a soft floor ring (`celebrateLevel` in `src/game/progress.ts`).

### Co-op

Each player past the first adds 40% more minions to every pack (`COOP_SCALING.count`) and their HP scaling, and the most foes alive is x1.5 in a room.
Each player's camera follows their own hero, so players can split up and defend the West and the East at the same time.

### Foe power by level band

A foe's level band is the clock's level band when it comes through its rift.
The hero's expected damage at a level is a table of anchors interpolated geometrically (`EXPECTED_HERO_DAMAGE` in `src/constants/stageArc.ts`):

| Level | 1 | 5.1 | 9.6 | 15.5 | 24.4 | 30 |
| --- | --- | --- | --- | --- | --- | --- |
| Expected damage | x1 | x1.15 | x2 | x2.4 | x25 | x210 |
| Before 3 December 2026 (levels 1, 15, 30, 50, 80, 99) | x1 | x1.7 | x4.8 | x14 | x1,200 | x16,000 |
| Before 29 November 2026 (same levels) | x1 | x3 | x40 | x300 | x24,000 | x150,000 |

The late anchors are high because a full stage's build compounds: skill ranks, Mastery, chests, evolutions, Resonance procs and Flow multiply each other.
On 29 November 2026 each anchor was multiplied by the growth model's measured power of a planned build under the new pick rules divided by its power under the old ones: x0.57 at 15, x0.12 at 30, x0.046 at 50, x0.05 at 80 and x0.11 at 99.
A well-planned build faces about the same difficulty as before, and a random build falls further behind.
On 3 December 2026 the same method was used for the level cap, 12 picks, three ranks and fewer chests: the growth model's planned build at levels 5, 14, 24 and 30 against main's at 15, 44, 80 and 99 measured x0.68, x0.26, x0.021 and x0.013, and the anchors between were read off geometrically (x0.42 at 9.6, x0.17 at 15.5).
Late builds compound far less, since a stage now holds at most 6 skills of 3 ranks and about 5 chests.

- Minion HP is fixed per foe type for the whole run (owner rule, 28 November 2026): each stage has a ladder of foe types (`StageDef.ladder`) on 8 steps (`LADDER_RUNGS`: levels 1, 5.1, 8.4, 12, 14.9, 16.4, 19 and 23.8).
  A foe's HP = its step's hits x 0.62 (`PACK_HITS`) x 10 (`FOE_HIT`) x expected damage x crowd toughness at the step's level x the stage's HP multiplier; flyers take half (`FLYER_TOUGHNESS`).
  Pack foes take half their step's hits because a stage brings all its foes in 5 minutes.
  Step 1 foes always have 10 HP (5 for flyers), so one level-1 hit kills them on every stage and in co-op.
  Steps sit where crowd damage grows about 3 to 5 times, so a type falls from its step's hits to a few hits by the next step, when a tougher type takes over.
  Spawns pick from the newest three steps open at the current level, weighted 4, 2 and 1 (`src/utils/ladder.ts`).
  Crowd toughness (`CROWD_TOUGHNESS`) is x1 to level 14, x3.2 at 17, x0.97 at 24.4 and x0.36 at 30: crowd clearing jumps around level 15 as area skills and procs arrive, then grows more slowly than damage to one target, which the boss anchors follow.
- Steps 1 to 4 flinch: they attack at 0.6 times the pace, only within 56 px across and 84 px up or down, and any hit staggers them and stops their attacks for 1.2 s (`FLINCH`).
  Steps 5 to 8, mini bosses and bosses are armored: they never stagger and keep attacking, so each of their attacks has a clear telegraph and a recovery to punish.
- A pack elite has the HP of 36 hits at the clock's level whatever its type, 70% of that for a flyer (`PACK_ELITE`).
- Called elite, mini boss and boss HP = `HERO_DPS_AT_LEVEL_1` (30) x expected damage at the level they are fought at x `TIME_TO_KILL` (elite 20, mini boss 420, boss 300) x the stage's HP multiplier.
  On 29 November 2026 the stage boss went to 450 for a 5 minute stage, then back to 150 at the owner's request the same day; later stages and Hyper keep their multipliers on top.
- Death bursts (Wildfire, Shatter, Plague) deal their share of the fallen foe's max HP, but at most 2% of a mini boss's or boss's own max HP (`BIG_FOE_BURST_CAP`), so a dying crowd does not melt the boss.
- A mini boss lasts at least about 30 s and a boss about 48 s (`FIGHT_PACE`, `src/game/bossFight/pace.ts`): one that loses HP faster than that pace takes less damage until the clock catches up, so a strong build still meets every phase.
- Damage = `1 + 0.034 x (level - 1)` (x1.99 at 30) x the stage's damage multiplier; bosses and mini bosses x0.85 of that (`BIG_FOE_POWER`) and their own profile power.
- Attack pace follows the wave the band matches, `bandWave = 1 + 29 x (level - 1) / 29`, which is the level band itself, through the existing aggression scaling.

Every stage has the same foe HP and damage, the Sunlit Ruins' (owner decision, 3 December 2026): the stage tiers' x1.3 to x3 HP and x1.1 to x1.6 damage are gone, along with the crystal's 15% more HP per tier.
A stage's tier (`STAGE_TIER` in `src/constants/stageGraph.ts`) now sets only its Hyper price.

Each stage has one twist (`StageDef.twist`) that changes one rule for the whole run:

| Stage | Twist | Rule |
| --- | --- | --- |
| Sunlit Ruins | Kind Sun | foes hit x0.8 |
| Storm Marsh | Swarming Fen | x1.3 foes a second |
| Cinder Foundry | Hot Forge | foes HP x0.8, damage x1.2 |
| Frostglass Caverns | Hard Ice | foes HP x1.25, damage x0.85 |
| Thunderhead Skyway | Storm Front | foes act x1.15 faster |
| Drowned Archive | Gilded Pages | an elite every 15th foe |
| Moonlit Ruins | Gloam Tithe | gold x1.5, hearts x0.5 |
| Veil Spires | Torn Veil | an elite every 10th foe |
| Blightroot Hollow | Rot Bloom | no hearts |
| Abyss Citadel | Black Sun | foes act x1.2 faster |
| Sunken Court | Deep Water | a hero in the air falls x0.72 as hard, blows throw foes x1.25 |
| Lantern Market | Festival Night | x1.3 foes a second, gold x1.5 |
| Glass Dunes | Long Noon | foes HP x0.82, damage x1.2 |
| Bone Orchard | Restless Dead | 22% of slain minions stand up once more at x0.45 HP, foes HP x0.9 |
| Brass Meridian | Winding Up | foes act up to x1.3 faster toward the end of each minute |
| Hollow Theatre | Full House | an elite every 10th foe, gold x1.3 |
| Starfall Crater | Thin Air | a hero in the air falls x0.8 as hard, blows throw foes x1.45 |
| Mirrormere | Two of Each | elites come two at a time |
| Amber Hive | The Swarm | x1.55 foes a second, HP x0.7 |
| The First Rift | No Quarter | foes act x1.16 faster, no hearts |

A Hyper stage plays the same clock with foes acting x1.25 faster and x2 gold (`HYPER`).
Gold per foe is x0.4 of the wave-mode drop in stages (`FOE_BAND.goldShare`), since a stage has about 800 foes.

### Bosses and mini bosses

`src/game/bossFight/` runs every mini boss and boss fight.

- Three phases: phase 2 at 70% HP (each boss's own enrage now reads `BOSS_PHASES.second`), phase 3 at 35%. Each change pushes the hero back, calls the profile's adds and makes the boss untouchable for 1.2 s.
- Haste on the boss's ordinary attack cooldowns: x1 in phase 1, x1.2 in phase 2, x1.4 in phase 3 (`BOSS_HASTE`, `BOSS_FRENZY`).
- Sixteen big foes fight by a script (`src/game/bossFight/scripts/`): one main attack made of beats, each a lit wind-up of at least 0.5 s and a strike.
  The lit floor tells the answer: a low band with arrows is jumped, a tall veil is left, and a bar at head height passes over a hero who stays on the floor.
  When a hero stood near the attack and no hero was caught by it, the boss stands OPEN for 2.4 s (mini boss) or 2.6 s (boss) and takes x1.5 from the hero's own blows (`OPENING`).
  Phases 2 and 3 change the beats: more of them, a new order or a new answer.
  Bramble Tusk, the Forge Marshal, the Rift Marshal and the Cinder Smith keep their own fights and openings.
- The entrance holds the boss for 1.5 s while the hero moves freely.
- The finish (`bodyBreak.ts`): the world slows for 0.85 s while light runs through the seams of the body, then the body comes apart in its own pixels.
  A stage boss's fall also clears the other foes, and no cards open and no new foes come until it is over.
- Big foes never hurt by touch and are never launched.
- A big foe may carry its own share of that HP (`BossProfile.hp`): Bramble Tusk 1.6, Abyss Sovereign 1.4, Oakheart 1.3, Bog Hulk 1.15, Cinder Smith 0.9, Gloam Shepherd 0.8, Sporeheart 0.6, the rest 1.
- `BIG_FOE_POWER` (0.85) scales every blow of a mini boss or boss on top of the stage's damage, so three to four blows fell a hero.
- A stagger bar under the HP bar fills with damage taken: 8% of max HP the first time, x1.4 more each break; it drains after 2 s without a hit. When full, the boss is stunned for 2.6 s.
- Crowd control shortens on repeat: each new stun, freeze, hold or pin lasts x0.6 per earlier one, and one is forgotten every 8 s (`CONTROL_RESIST`). Stagger breaks count.
- Enrage timer: a mini boss enrages after 90 s and a boss after 240 s: x2.4 haste and x1.5 damage. The HUD shows the time left in the last 30 s.
- Reeling (`REELING` in `src/constants/combat.ts`, `src/game/enemies/reel.ts`): a parry or a perfect dodge against a mini boss's or boss's blow makes that foe reel for 2 s of game time.
  It takes 1.5 times the damage from the hero's own blows, abilities and ultimate (damage over time, skill procs and Resonance get no bonus), its damage counts twice toward the stagger bar, and its next attack waits at least 0.6 s.
  Its current move is not cut and it gets no knockback or stun.
  A reel is never extended, and the same foe cannot reel again for 3 s after one ends, so it is open at most 2 s in every 5 s.
  The bonus never stacks on a foe's own punish window: when its own `takes` already returns more than the damage before it (the Bramble Tusk's tangle, the Forge Marshal's stuck maul), that result is kept as it is; a guarded or armoured phase that takes 0.4 takes 0.6 while reeling.
  The blow belongs to the foe whose step dealt it, or whose effect did (`actingFoe` in `src/game/foeFx.ts`); a boss fight's combo and signature casts belong to the boss that cast them, wherever they land.
  Stage hazards and effects no foe owns run with no acting foe and report no blower (`asNoFoe`); only foe code that runs outside a foe's step falls back to the nearest foe within 44 px.
  Hazards and the crystal never make anything reel, and The Unblinking never reels.
  A minion or elite whose blow was dodged or parried just in time stands open for 1.1 s (`OPENED`): its move is cut, it cannot act, it shows the same gold outline and it takes the same 1.5 times damage.
  In a co-op room any seat's parry or perfect dodge starts it and every seat's hits get the bonus.
  A reeling foe shows a pulsing gold outline that blinks in its last 0.4 s, and the boss bar's stagger bar turns gold.

Big foe fights stay readable (`src/scene/callouts.ts`, `src/scene/heroRim.ts`, `BIG_FOE_HIT` and `HERO_RIM` in `src/constants/hitFeel.ts`):

- A stagger break or a reel shows a callout over the foe it belongs to: STAGGERED in red while the stagger lasts and for at least 1.2 s after the break (a boss that shrugs off stuns ends the stun at once, as the Cinder Smith does outside SPENT), or REELING in gold while the reel lasts, never both, with STAGGERED first.
  A foe kind may show a word of its own after those two (`EnemyKind.callout`), such as the Cinder Smith's SPENT in steel, so only one plate ever shows.
  It is a dark plate with a 1 px dark edge whose bottom sits 4 px over the foe's box, kept 4 px inside the screen's sides and 2 px under the HUD and the crystal bar.
  It pops one size larger for its first 0.08 s and fades over the last 0.2 s; with reduced motion it skips the pop.
  Damage numbers over that foe stop rising 1 px under the plate and fade there, so no figure sits under it.
- A hit's word (CRIT, BACK, AIR, BREAK) shows once per foe: a new number over a foe that already shows the same word carries only its figure.
  A word cue without a number (KEEN, PARRY, PERFECT) gives way to the same word popping within 40 px of it, so a string of Keen blows shows one KEEN (`CUE_REPEAT`).
- A hero's hit sparks on a mini boss or boss are 0.7 times as large, sit on the edge of the foe's box nearest the hero, at the hero's height kept within the middle 60% of the box, and at most 3 show on one foe, a new one ending the oldest.
- A mini boss's or boss's hit flash goes at most 0.25 of the way to white, or 0.35 for heavy blows and crits, and a 1 px white rim rings it while the flash lasts, so its face and gear stay in view under a fast string.
- A hero whose box overlaps a living mini boss's or boss's box, or comes within 4 px of it, gets a rim: a dark outer line and an inner line in the hero's own light.
  It fades in over 0.08 s and out over 0.15 s, per seat in a room, and never shows while the hero is hidden or in the first 0.06 s of being hurt.

A mini boss is one of its stage's own foes, or a foe of its own, drawn with its art inside a ring in its own light, with a name, an epithet card, the boss bar and telegraphed moves it casts every 6.5 s (4.5 s from phase 2): a floor ring and light flare for 0.75 s, then pillars of light onto the hero, a row of floor spikes both ways, a call of two or three adds, or a fan of thorns to both sides (`src/game/miniBoss/`).
Only Bramble Tusk, the Forge Marshal and the Rift Marshal still cast those moves; the others fight by a script.

The Sunlit Ruins' Bramble Tusk is a foe of its own (`src/stages/prologue/foes/brambletusk/`).
It has no contact damage.
Its Gore Charge paws the ground for 0.8 s, then charges up to 220 px; a hero in the way takes the hit and a toss, and the charge stops.
A charge that misses, because the hero dodged through or jumped it, runs on 36 px past the hero, skids and leaves it tangled for 2.4 s, taking 1.75 times the damage from the hero's own blows, abilities and ultimate (picked skills and damage over time get no bonus).
A charge into the field's edge or the crystal crashes and tangles it for 2.8 s; the crystal takes the blow.
A stagger break during the skid or the tangle keeps it tangled until the stun or the tangle ends, whichever is later, and a stagger during the skid bends it from the skid into the tangle over 0.12 s.
A jump clears the charge once the tusks have passed under the hero; the gore box reaches 14 px up, the height of its lowered tusks.
When it besieges the crystal it trots back for a run-up first, so its charge tramples the foes around the crystal.
From phase 2 a missed charge turns and charges back once before the tangle.
The charge tramples minions in its path for 30% of their HP and throws them aside.
Close in front of a hero it hooks with its tusks, never twice without a charge between, and its signature move is the Bramble Volley of 5 thorns (7 from phase 2).
The Volley comes only while it walks: it waits through every other move, and its telegraph starts again once it walks.

The Cinder Foundry's Forge Marshal is a foe of its own (`src/stages/foundry/foes/forgemarshal/`), an armoured foreman with a tower shield and a molten maul.
It has no contact damage.
While it walks it raises the tower shield against frontal blows; blows from behind always land.
Its Anvil Fall heats the maul overhead for 0.9 s (0.75 s from phase 2) while crack lines glow on the floor on both sides, then slams in front of it: a hero in reach takes the blow and a knockback, and it lifts the maul and walks on after 0.6 s.
The slam sends fire jets 13 px high along the crack lines, outward from 100 px in front, past where a dodge back out of the slam's reach ends, so a hero who jumps the slam in place or dodges away lands clear of them while a hero hanging back further out takes a jet, and from 64 px behind, past where a dodge through the slam ends (7 jets a side, 9 from phase 2); a normal jump or a dodge clears them.
The jets rise when the maul lands, so a slowed Marshal never fires them early.
The slam's box reaches 20 px up, where the maul head comes down, so a jump at the flash clears it.
A slam that misses every hero sticks the maul in the floor for 2.4 s (2 s from phase 3) when a hero stood inside its reach (4 to 42 px in front, 20 px high), or dodged or jumped within 64 px of that reach, during the wind-up or the strike; a hero dodging or jumping further away earns nothing: it stands bent over the handle with its guard down, taking 1.75 times the damage from the hero's own blows, abilities and ultimate.
A slam that misses while every hero stood still out of its reach sticks nothing: it lifts the maul after 0.6 s and walks on, with no second slam.
A slam on the crystal sticks it for 2.8 s; the crystal takes the blow.
A stagger break while it is stuck keeps it stuck until the stun or the window ends, whichever is later, and it wrenches the maul free in 0.25 s.
From phase 2 a missed slam is followed by a second slam with a 0.5 s wind-up before it sticks; a hit on either slam ends the chain with no window.
Close in front of a hero between slams it bashes with the shield after a 0.45 s draw-back, never twice without an Anvil Fall between, and its signature move is the shared pillars of light, cast only while it walks.

The Cinder Foundry's stage boss, the Cinder Smith, has a fight of his own (`src/stages/foundry/foes/cindersmith/`).
He has no contact damage: walking into him while he walks no longer hurts the hero.
His Furnace Breath is his main attack: with a hero within 58 px it is weighted 4.5 against the Hammerfall's 4, and 1.5 from farther away.
It warms up for 0.9 s (times the wave's wind-up scale) while his body warms toward molten gold, the flame's outline flickers and a glowing ember stake rises 12 px out of a ring on the floor where the flame stops, 88 px from his mouth, drawn over the foes in front of it, then burns for 1.05 s.
The flame drops steeply from his mouth before it fans out along the floor, so a hero meleeing him from the front stands in it.
When the breath starts, the game notes whether any standing hero is within 100 px of him (`SMITH_SPENT.answerReach`).
A hero counts as burned only when the breath actually lowers their HP: a perfect dodge, a parry, a block, a guard, armour that absorbs it or a crystal strike burns no one.
A hero who stands in the flame while untouchable for a moment (just hurt by another foe, warping, in an ultimate) is caught in it all the same, so no SPENT, and is burned if they still stand in it once that ends; a dodge is judged as a dodge.
If a hero was within reach at the start and no hero was burned or caught, the flame sputters in its last 0.15 s and he goes SPENT; otherwise he recovers as before.
Stepping behind him, backing out past the post during the warm-up or a perfect dodge through the flame all open it; standing in the flame or staying far away does not.

SPENT lasts 2.2 s, or 1.7 s once his armour has cracked (`SMITH_SPENT` in the Smith's `constants.ts`).
Over 0.45 s he sags and then slumps forward over his hammer: his upper body drops 8 px and pitches toward his facing, and he breathes with a 1 px bob while he stays down.
His beard and furnace cool to dull red and his hot pixels to iron, steam puffs from his mouth and pauldrons, his own glow shrinks to 24 px, and SPENT shows in steel on the plate over him.
The slump and cooling are drawn in code over his painted frame (`EnemyKind.artShape`), with a light iron tint of his own (`EnemyKind.tint`) on top; a hit's flash, a freeze or a slow field tints over it.
Without the painted art (`foeart=off`) his code-drawn sprite takes the same pose, with flat bellows, a two-row ember beard and iron seams.
He takes 1.75 times the damage from the hero's own blows, abilities and ultimate (damage over time and skill procs get no bonus), and each such hit spits 3 steel sparks; Reeling never stacks on it.
He does not walk, attack, summon or cast; in the last 0.35 s he heaves upright, swelling past his stance for a moment as his body reheats with a warm flash and molten sparks from his chest, and walks on.
While he is spent a stagger break knocks him down for the full 2.6 s: STAGGERED replaces SPENT, the bonus still applies, and when the stun ends the window ends with it and he walks on.
Outside SPENT he still shrugs off stuns: a break resets the bar and the next one costs 1.4 times more.
In a room, any seat within reach at the start can open it, a burn on any seat closes it, and every seat's hits get the bonus.
Each SPENT window in a real run counts toward the Quenched achievement.

| Stage | Mini boss | Built from | Main attack |
| --- | --- | --- | --- |
| Sunlit Ruins | Bramble Tusk | its own foe | Gore Charge, with thorns beside it |
| Storm Marsh | The Mire King | Mire Toad | leaps onto the hero's spot, mud runs out both ways |
| Cinder Foundry | Forge Marshal | its own foe | the anvil, with pillars beside it |
| Frostglass Caverns | Rime Oracle | Cryomancer | ice falls in a row, one stretch after another |
| Thunderhead Skyway | Storm Captain | Sky Guard | bolts on every second stretch, then the ones between |
| Drowned Archive | Grand Tomeguard | Tomeguard | low and high lines of ink in a passage |
| Moonlit Ruins | Gravewarden | Husk | burns all the ground before it |
| Veil Spires | Rift Marshal | Rift Knight | spikes and pillars |
| Blightroot Hollow | Rot Queen | Rot Crawler | rings of rot to a beat |
| Abyss Citadel | Void Reaver | Void Stalker | comes up under the hero, again and again |

| Stage | Boss | Main attack |
| --- | --- | --- |
| Sunlit Ruins | Oakheart | a line of roots, then roots around it |
| Storm Marsh | Bog Hulk | slides along the floor on its belly |
| Cinder Foundry | Cinder Smith | Furnace Breath |
| Frostglass Caverns | Rimeclaw | freezes the far floor, then the near floor |
| Thunderhead Skyway | Tempest Roc | drops out of the sky onto the lit floor |
| Drowned Archive | Pagewyrm | bursts up from under the floor |
| Moonlit Ruins | Gloam Shepherd | calls moonfire home from both ends, then sends it out |
| Veil Spires | Rift Warden | drops a cage around the hero, then crushes it |
| Blightroot Hollow | Sporeheart | rot blooms over the floor but for one clean patch |
| Abyss Citadel | Abyss Sovereign | a cleave, a ring of pillars and a quake in turn |

The Rift Marshal casts its spikes and pillars only while it walks, like the Bramble Tusk and the Forge Marshal: a telegraph never starts while it winds up a cut, flickers for a blink, arrives or swings.
From the moment the ring starts charging until the last spike or pillar can no longer hurt, it stands still with its glowing blade raised back over its head, so its body tells the signature as well as the ring.
It keeps its frontal guard through the cast, blows do not stagger it out of the pose (a stagger it is in when the ring starts ends at once), and if a heavy blow knocks it down while spikes or pillars are still out, it raises the blade again as soon as it is up.
Once the last spike or pillar of a signature can no longer hurt, it waits 1 s before its next cut or blink.
Its next ring may not start until 1.5 s after that calm ends, which changes its enraged phase 2: there the countdown would start the next ring before a cut or blink fits, and the wait gives it a free window for cuts and blinks between rings.
Phase 3 already spaces its rings 4.55 s apart with one cut or blink between them, and phase 1 and phase 2 before the enrage keep their rhythm, since their countdown runs past the window anyway.
A foe kind holds its signature with `holdsSignature` (neither the telegraph starts nor the cast lands while it is true) and delays the next one with `delaysSignature` (the countdown runs, but the telegraph waits while it is true).
A Rift Knight in the field keeps its usual rhythm.

### Tuning record (road loop)

These runs measured the road loop that the crystal defense replaced on 28 November 2026.

Measured on 27 November 2026 with a scripted Kael in headless Chromium (`/tmp` scripts, not in the repo) that walks right, mashes attacks and spells, jumps walls, takes the first card of every pick and the chests, and is healed back to half HP whenever it drops lower, so it never falls.
Full runs of the Sunlit Ruins from the stage screen, game time:

| Run | Tuning | Opening (to level 15) | Middle (to the mini boss) | Mini boss fight | Final act | Boss fight | Whole stage |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | first curve | 3.6 min | 4.4 min | 18 s | 3.3 min | 10 s | 12.1 min |
| 2 | x2 to x13 late | 4.0 min | 6.9 min | 14 s | 8.9 min | 6 s | 20.1 min |
| 3 | same | 3.6 min | 4.2 min | 16 s | 2.7 min | 7 s | 11.1 min |
| 4 | death bursts capped | 3.5 min | 5.1 min | 28 s | 2.8 min | 22 s | 12.3 min |
| 5 | final curve | 3.5 min | 5.4 min | 25 s | 11.5 min | 95 s | 22.6 min |

After run 5 the mini boss time to kill was doubled (85 to 170) for a 45 to 60 s fight.
The five-minute stage cut it from 170 to 128 in 0.16.2, so a mini boss felled on pace falls before the boss call.
The bot never dodges and cannot die, so a player is slower in every column; the targets (about 25 minutes, a 45 to 60 s mini boss, a 2 to 3 min boss) are set against the bot at about 0.8 of a player's time.
The runs vary a lot with the cards the bot is dealt (compare runs 2 and 3, same tuning): a build that stacks one element snowballs.
A Storm Marsh run (tier 2) on the run 2 curve took 5.7 min to level 15 and 5.4 min more to the mini boss.
One Frostglass Caverns run on the final curve reached level 73 at 23 min.

### Tuning record (pick rules of 29 November 2026)

Measured on 29 November 2026 with the playtest harness (`bot --start-stage prologue`), one run per row, since the harness is deterministic.
"Old" is the build before the pick and chest changes of that day, "new" the build after them.
The mash bot takes the first card of every pick.

Sunlit Ruins stage:

| Bot | Old | New |
| --- | --- | --- |
| Skilled Kael | crystal lost at 11:06 game time, level 91, 61 picks | cleared at level 92, 24 picks |
| Mash Kael | still going at the 12 minute limit, level 96, 64 picks | crystal lost at level 83, 22 picks |
| Skilled Cerise | cleared at level 96, 63 picks | cleared at level 99, 26 picks |

Wave arena, skilled bot:

| Hero | Old | New |
| --- | --- | --- |
| Kael | fell at wave 20 | cleared wave 30 |
| Brynn | cleared wave 30 | fell at wave 20 |
| Cerise | reached wave 25 at the limit | reached wave 25 at the limit |

### Tuning record (5 minute stage, 29 November 2026)

Measured on 29 November 2026 with the playtest harness, one run each, with a scenario that samples the crystal every 10 s.

| Stage | Bot | Result |
| --- | --- | --- |
| Sunlit Ruins | Skilled Cerise | cleared at 4:55 with 516 of 1,500 crystal HP, the boss killed in about 66 s |
| Sunlit Ruins | Skilled Kael | crystal held at 539 HP, the boss at 39% when the run limit stopped the run in overtime |
| Sunlit Ruins | Skilled Brynn | crystal lost as the boss arrived |
| Sunlit Ruins | Mash Kael | crystal lost during the swarm |
| Storm Marsh | Skilled Kael | crystal lost at 3:05 |

Before the mini boss moved to 30% (1:30), every bot lost the crystal during the mini boss fight.
The concave band had put the crowd toughness peak (level 55) on top of it.

### Tuning record (big fight pace, 14 December 2026)

`BIG_FIGHT_PACE` moved from 0.4 to 0.3 in 0.20.1 so a hero who duels the mini boss or boss loses fewer seconds of it to the field.
In 0.20.0 the crystal fell 34.6 to 35.3 s into the Forge Marshal fight and 38.9 to 40.4 s into the Rift Marshal fight for Kael and Brynn on both bots, against designed kill times of 102.4 and 128 s.
Measured with the Fun benchmark's `bossFights` job (Kael, Brynn and Cerise on the Cinder Foundry and the Veil Spires, skilled and mash bots), on 0.20.0 and on the 0.20.1 branch:

| Fight | 0.20.0 | 0.20.1 |
| --- | --- | --- |
| Forge Marshal, Kael and Brynn | shattered at 34.6 to 35.3 s | shattered at 36.2 to 37.3 s |
| Forge Marshal, Cerise | cleared in 18.8 and 24.6 s | cleared in 19 and 25 s |
| Rift Marshal, Kael | shattered at 38.9 and 40.4 s | shattered at 45.1 and 45.4 s |
| Rift Marshal, Brynn | shattered at 39.7 and 40 s | skilled cleared in 49.9 s with 8% of the crystal left; mash shattered at 46.8 s with 16% of his HP removed |
| Rift Marshal, Cerise | cleared with 73% and 75% of the crystal left | cleared with 97% and 100% left |
| Stage bosses | every run shattered | every run shattered |

Skilled clears went from 2 to 3 of 12 fights (M2.1 16.7 to 25).
The Forge Marshal fight still ends on a shattered crystal for Kael and Brynn, so the next lever there is crystal HP.

### Tuning record (close field, 25 December 2026)

Measured in Orca's browser on the dev build with full runs from 0:00, one run for each hero and stage, after the ranks and turns of `formation.ts` were merged.
The planned bot is the skilled bot that also breaks gates and spends the Surge.
Its runs had 300 crystal HP; the other two rows had 325.

| Bot | Runs | Cleared | A foe within 60 px | A foe within 160 px | Falls a run |
| --- | --- | --- | --- | --- | --- |
| Skilled | 6 | 5 | 49% | 83% | 2.7 |
| Mash | 6 | 2 | 83% | 93% | 6.8 |
| Planned | 6 | 4 | 67% | 88% | 4.2 |

With 300 crystal HP the skilled bot cleared 4 of 6 and the mash bot 0 of 4.
On 0.22.0 the same script gave the skilled bot 14% and 4% within 60 px on two stages, and both runs lost the crystal, at 2:36 and 0:56.
The levers, in the order they moved the result: the thin field floor (presses heroes who clear fast), the alive cap (relieves heroes who do not), the crystal's damage per blow and its HP.

## Chests

- In a stage, the elite called at 16% (0:48) and the mini boss always drop one; any other elite drops one only every sixteenth elite killed (`STAGE_CHEST.eliteEvery` in `src/constants/defense.ts`, `eliteLeavesChest` in `src/game/adventure/defense.ts`).
- Touching a chest opens it (`src/game/chests.ts`).
- It raises one held technique below rank 2 to rank 2, at random; with none left to raise it gives a rest: HP +50% and Energy filled (`rollChest` in `src/utils/chests.ts`).
- Opening never pauses the game.
  The reward applies at once, with the chest sound and a burst of gold.
  A small panel under the hero's bars shows it for 3.5 seconds of play plus 0.8 for each reward after the first, then fades (`CHEST_NOTICE`, `src/ui/chest/chestNotice.ts`).
  Chests one hero opens in the same step share the panel.

## Class Mastery

`MASTERY` in `src/constants/growth.ts`, the points in `src/utils/mastery.ts`, the store `src/store/mastery.ts`, kept in the save's `mastery`.

- A run earns points for the hero and the class it ended in: 60 for the whole stage survived (shared by the time held), 60 more for a clear, 0.5 per execution, all times 1.5 on a Hyper stage (`masteryEarned`).
- Ranks 2 to 10 need 120, 350, 750, 1,400, 2,200, 3,200, 4,400, 5,800 and 7,500 points.
- Rank 2 opens the class's secret technique.
- Rank 3 lets a run start in the class: the hero screen's class tree sets the start class (`chooseStartForm`), and the run calls `resetForm` with it, with no blast.
- Rank 4 starts every run in the class with one of the class's techniques at random (`beginForm` in `src/game/startRun.ts`).
- Rank 5 gives a gold name plate and the class's master colours; the view reads `mastered(heroId, formId)`.
- Rank 6 opens the class's deep secret, rank 7 gives one more reroll in every run started in the class, rank 8 the grand colours, rank 9 raises the technique of rank 4 to its second rank, and rank 10 is Grand Master.
- The colours a class wears are chosen on the hero screen (`wearColours`); the newest are worn until the player chooses.
- A co-op guest earns Mastery in its own save from the end-of-run message (`withGuestMastery` in `src/game/runReport.ts`), and the host deals a guest's secrets from the guest's loadout (`wearSecrets`).

## Vows

`VOWS` in `src/constants/vows.ts`, sworn on the stage screen of a cleared stage, at most five at once (`MOST_VOWS`).
Each Vow changes one of the run's rates and pays 10 to 25% more gold and Class Mastery; the pays add up.
The Vow Keeper in the Armory raises the pay by a tenth a level.

## Run rates

Everything outside a hero's kit that makes a run easier or harder is one number in `RunRates` (`src/types/armory.ts`), read by `runRates()` where that number is used.
The Armory adds its levels, and Vows, Pacts and the depth of an Expedition multiply on top (`bondRates` in `src/store/bonds.ts`).
A Pact or Vow that needs more than a number names a `trait`, and its code sits in `src/combat/bonds/`.

## Rift events

Two events come up in every stage run and three with the Star Chart, at random moments between 19% and 60% of the clock and never beside a big foe (`EVENT_SHARES` in `src/constants/riftEvents.ts`, `src/game/events/`).
An Expedition leg has an event half of the time.
Rooms have none yet.

| Event | What happens |
| --- | --- |
| A star falls | three blows break it: Energy and Burst fill and it bursts over the foes around it |
| A gold thief | it runs from edge to edge for 15 s and drops gold when hit |
| A bounty | a crowned elite to fell within 24 s for a chest and gold |
| The red hour | 16 s of faster foes and twice the gold |
| The still hour | foes at a third of their pace for 9 s |
| Crystal rain | nine shards, each a tenth of a Crystal Surge |
| Rift storm | 9 s of bolts that warn for 0.95 s and strike foes and hero alike |
| A war banner | foes near it take half until it is cut down |
| Twin rivals | an elite on each side, and a chest when both fall |
| An anvil | a blow on it spends 40 of the run's gold and raises a technique to rank 2 |

## Journeys

`src/game/journey/` runs both, with the legs planned in `src/utils/journeyPlan.ts` and the numbers in `src/constants/journey.ts`.
A leg is a stretch of the stage clock played on any open stage (`LegPlan`): it starts at `from`, moves at `rate` and ends when its goal is met.

- **Expedition**: six legs of 50 s of clock each, played at x0.62 so a leg lasts about 80 s and the hero grows from level 1 to 30 over the journey.
  The goals are Hold (the clock), Hunt (three Rift gates), Duel (the mini boss) and Lord (the boss, always the sixth leg).
  Each door shows its stage, its goal and what it pays: a Pact, two techniques, mending or gold.
  Foes drop x0.65 of their stage gold in an Expedition (`EXPEDITION.foeGold`), since its legs are short and crowded.
  The hero heals 20% between legs and the crystal keeps its cracks.
  After the sixth leg every further one plays the end of the clock with foes at x1.28 HP and x1.12 damage a leg.
  A journey is saved between legs and can be picked up again.
- **Hall of Lords**: every boss the player has slain, in a random order, at level 30 with eight picks before the first door and one after each lord.
  No other foes come. A felled lord heals the hero 50%, and each fall costs a quarter of the crystal.
  Lords come at the strength they have in their own stage (`LORDS.clock`), and the doors climb from there: the first has x0.65 HP and x0.3 damage, and each door after it adds 0.03 and 0.035.
  A blow never takes more than 30% of the hero's HP, so the climb is felt until about the tenth door.
  In simulation good players fell 4 to 8 lords, and about a third still stood after eight.
- **Daily Rift**: hero, stage and two Vows drawn from the date (`src/utils/daily.ts`), the same for everyone.
  The first clear of the day pays 120 gold and 30 more for each day in a row, up to a week.

## Practice

Practice opens every hero and class at level 12 on the training ground, and nothing in it is counted (`src/game/practice.ts`).

## End of run screen

- Every hit is recorded by source (`src/game/damageLedger.ts`).
- The result screen shows the hero's portrait in the class the run ended in with the grade, then time, level, foes, best rank and damage with the best run beside each, the Mastery gained with a bar toward the next rank, what the run gained, the three unlocks closest to opening, and the sources of damage with a bar, the damage and its share.
- Sources are named Attacks, Heavies, Core, Skill, Burst and Executions, each with its button's glyph (`src/ui/results/sourceLabel.ts`).
- The first clear of the Abyss Citadel and of The First Rift each show an ending before the result screen (`ENDINGS` in `src/constants/ending.ts`); it is kept with the hero, the class and the time, and the Codex shows it again.

## Discovery

The hero screen shows every class of a hero from the first run, with its Mastery.
The Codex lists each hero's classes, techniques and ascensions: one held at least once shows its text, one never held shows a silhouette with how it is reached, and a secret technique only names its class and the Mastery that opens it (`src/ui/menu/codexScreen.ts`, the record in the save's `seen`).
It lists the Pacts the same way.
The Bestiary shows every foe of every stage, each with its picture, its role, a line about how it fights and how many the player has slain, once the first has fallen (`src/ui/menu/bestiaryScreen.ts`, `src/constants/foeNotes.ts`).
The unlock goals and their pacing are in `docs/unlocks.md`.

## Ownership

- Growth (picks, cards, chests, Class Mastery, saves, unlocks, the Armory, achievements, co-op picks and every screen): `src/game/{progress,chests,startRun,runReport,runEnd,feat}.ts`, `src/game/coop/`, `src/utils/{build,cards,cardSupply,chests,mastery,stats}.ts`, `src/store/`, `src/ui/`.
- The fight and the kits: `src/combat/`, `src/heroes/` (`docs/hero-module.md`).
- Results: `src/game/damageLedger.ts`, the `source` of every `dealDamage` call, the result screen.
