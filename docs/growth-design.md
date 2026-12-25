# Growth design

The in-run growth rework agreed on 7 November 2026 after the growth review (`docs/growth-review/`).
Goal: a run where the right set of skills and charms, and some luck, compounds into hundreds of times the starting damage, where each pick can change the result, and where the end of run screen shows which source did the damage.
Skill stays about half of a win: the hero's own blows, dodges and the Flow multiplier.

This file is the contract between the parts of the build.
Numbers here are starting values; balance changes them in the constants files, not here, and updates this file when the shape changes.

## Words

- **Skill**: one of a hero's 20 skills, levels 1 to 8 taken in 3 ranks, then one evolution with a partner skill. The contract is `docs/skill-design.md`.
- **Rank**: one step of a skill: rank 1 is level 2, rank 2 level 4 and rank 3 level 8 (`SKILL_RANK_LEVELS`).
  The HUD strip of held skills, the chest notice, the pause screen and the card pips show ranks.
- **Resonance**: an element's rank, from the skills and Arts held in it.
- **Rift Art**: the spell a Rift stage's boss leaves; levels 1 to 5.
- **Card**: one choice in a pick. A card offers a new skill, a held skill's next rank, a Deeper Charge rank, an Attunement level or a Rift Art's next level.
- **Build**: the skills, Arts and evolutions a hero holds in a run. It lives in `progress.build` and resets with the run.
- **Chest**: dropped by mini bosses, bosses and elites (in a stage only some elites, "Chests"). Opening it raises held skills by a rank, gives Mastery or raises Rift Arts, or evolves a skill.
- **Flow**: a multiplier on all damage that the hero's own hits build and getting hurt breaks.
- **Source**: what dealt a hit, for the end of run screen: `attacks`, `abilities`, `ultimate`, or the id of a skill that dealt the hit on its own.

## Slots

- Skill slots open with the hero level (`SKILL_SLOT_LEVELS`): 4 at the start, the 5th at level 10 and the 6th at 20.
- A new skill is only offered while an open slot is free.

## Skills

Relics were removed on 7 November 2026 (`docs/skill-design.md`); their growth idea moved to each hero's own skills.
A skill's own hits (a summon, a projectile it launches on its own, damage over time) read the shared multipliers through `withCharms` (`src/game/skills/query.ts`): Multitude adds to amounts; Reach, Persistence, Swiftness and Haste multiply area, duration, speed and cooldowns.
Might applies to every hit centrally in `dealDamage`.

## Resonance and Fusions

Charms were removed on 25 November 2026: growth comes only from skills and Rift Arts.
Every skill and every Art has one of five elements (`SkillDef.element`, `ArtDef.element`).
An element's rank is the sum of held skill levels in it, plus 3 for an evolved skill, plus 2 per Art level (`RESONANCE_WEIGHT` in `src/constants/resonance.ts`).
Ranks are worked out in `refreshProgress` into `progress.resonance`, and the active Fusions into `progress.fusions`.

Every hit that is not damage over time resonates (`src/game/resonance/`):

- Blaze lays burn stacks worth a share of the hit; at rank 20 burning foes explode when they fall.
- Frost chills, then freezes a minion after a number of hits that falls with rank; frozen foes take more; at rank 20 chilled foes shatter when they fall.
- Storm may arc to nearby foes for a share of the hit, to one more foe every 8 ranks, with sure crits from rank 20.
- Venom lays poison stacks; each makes the foe take 1.5% more from every source; at rank 20 poison spreads on death.
- Void may echo the hit a moment later; from rank 24 it echoes twice.

Each element's headline figure (burn tick share, hits to freeze, arc chance, poison cap, echo chance) comes from `resonanceFigure` in `src/utils/resonance.ts`, which both the procs and an Attunement card read, with the labels in `RESONANCE_FIGURE`.
The labels say what the player sees: Blaze 4 to 6: burns deal 8% to 10% of the hit, Frost 2 to 3: foes freeze after 8 to 7 frost hits, Storm 1 to 2: chance to arc to a nearby foe 15% to 18%, Venom 1 to 2: poison stacks up to 11 to 12 on a foe, Void 2 to 3: chance a hit strikes again 11% to 14%.
A step that leaves the figure where it was reads `, no change yet` after it, as in Frost 2 to 3: foes freeze after 8 frost hits, no change yet.

A Rift Art's level text lists only the figures that level changes (`artLevelText` in `src/utils/artText.ts`): damage, size, reach, freeze and the art's own statuses from the `effects` of its level rows.
Its card and the chest notice show the first two of them.
A figure in pixels (size, reach, the Ink Tide's roll) reads as its growth over the previous level rounded to a whole percent ("size +15%"), and a growth that rounds to 0% is left out.
Each art keeps its status numbers in one per-level table in its own folder, which both its `status()` and its level rows read.

Arcs and echoes are hits that resonate again, up to `PROC_DEPTH`, which is where the multiplying growth comes from.
Each element also bends one build stat the skills read through `withBuild`: Blaze area, Frost duration, Storm cooldowns and projectile speed, Void amounts, Venom crit.
Two elements at rank 12 (`FUSION_RANK`) make one of ten Fusions (`FUSIONS`), each a rule that links the two procs.
A Fusion's name stays ??? on cards and in the Codex until the player has made it once.

## Hero growth

- Attack damage and ability power grow by `HERO_LEVEL_POWER` (x1.087) per level, compounding, so level 30 has about the x11 that level 99 had before the cap.
- Levels no longer raise max HP or MP (owner rule, 26 November 2026). Max HP and MP grow only from shards, below.
- A level up restores 25% of max HP and MP (`LEVEL_UP_RESTORE`), about what 8% a level gave over the old 99 levels.
- The ground string's length is fixed per hero (`CharacterDef.comboHits`); it no longer grows with the level.
- Armory stats stay flat and are the base the shards add to.

## Heart Shards and Mana Shards

`SHARD_GAIN`, `SHARD_DROP` and `SHARD_MOTION` in `src/constants/vitals.ts`, the drops in `src/game/shards.ts`.

- A Heart Shard adds 3 max HP for the run; a Mana Shard adds 2 max MP. The new room fills at once.
- Every boss and mini boss drops one of each. In wave mode the last foe of a wave also drops a Heart Shard.
- An elite drops each kind with a 10% chance; any other foe with a 0.15% chance. Training drops none.
- Shards pop out, fall and bounce, and are picked up by touch. Any left lying fly to the nearest standing hero after 7 seconds, so none is lost.
- Picking one up shows a banner ("Heart Shard +3 max HP", with the player's tag in a room), a ring and a burst in the shard's colour, and the bar flashes.
  While a mini boss or boss stands, the pickup shows a cue over the hero ("+3 MAX HP") in place of the banner.
- The HP and MP bars start at 60% of their width and grow to full as shards come in: full at 36 Heart Shards and 21 Mana Shards (`VITAL_BAR`).
- The shard counts live in `progress`, so each player in a room keeps their own.

Tuning: in a crystal defense the sure shards come from the mini boss and the boss on the clock.
The rest come from elites: the elite called at 16% of the stage (0:48), every third foe from the East (`SIDE_STYLE`), and every foe at the stage's own elite rate (`eliteEvery` in its modifiers), so stages with more elites give more shards.

## Pacts: drain and regeneration

A skill may carry a pact (`SkillDef.pact`): HP a second, MP a second and a share of attack and ability power, each per skill level, so level 8 (or the evolution) carries 8 times the level 1 amount.
The three pacts are `PACT` in `src/constants/vitals.ts`:

| Pact | Per level | At level 8 |
| --- | --- | --- |
| Blood | -0.4 HP/s, +6% power | -3.2 HP/s, +48% power |
| Mending | +0.3 HP/s, -0.25 MP/s | +2.4 HP/s, -2 MP/s |
| Focus | +0.35 MP/s, -3% power | +2.8 MP/s, -24% power |

Each hero has one Blood skill and one Mending or Focus skill:

| Hero | Blood | Mending or Focus |
| --- | --- | --- |
| Aldric | Penance | Resolve (Mending) |
| Brynn | Bloodletter | Iron Skin (Mending) |
| Calder | Point Blank | Speed Loader (Focus) |
| Cerise | Thorn Wounds | Poise (Mending) |
| Kael | Rift Wound | Spellwarp (Focus) |
| Saya | Weeping Cut | Still Water (Focus) |
| Vesper | Falling Night | Wanderer's Grace (Mending) |
| Yun | Thousand Cuts | Harmony (Mending) |
| Zafir | Opened Veins | Hot Gale (Focus) |

Rules:

- Pacts add up across held skills into `progress.hpPerSecond` and `progress.mpPerSecond` and a power share on attack damage and ability power (`refreshProgress`).
- Drain never kills: HP drain stops at 1 HP (`DRAIN_FLOOR`). A hero at 1 HP still falls to the next blow. MP drain stops at 0.
- Regeneration stops at max. The rates run only while the hero stands and the game plays.
- A card shows the pact at the level it reaches: power in gold, a drain in red ("Drains 1.6 HP/s"), a regeneration in green ("Regains 1 MP/s").
- The pause screen shows the net HP a second under the held skills when it is not zero, red for a drain and green for regeneration.
- Resonance does not touch pacts.

## Flow

`FLOW` in `src/constants/growth.ts`.

- Every hit of the hero's own (`attacks`, `abilities`, `ultimate`) that lands on a foe adds 1 stack. A perfect dodge or a parry adds 6.
- Up to 25 stacks, +20% per Resonance level. Each stack is +4% damage on every source, skill sources included, so a full bar doubles damage.
- 2.5 seconds after the last hero hit, stacks drain at 4 per second. Getting hurt leaves three eighths of them, rounded down.
- The HUD shows the multiplier beside the hero's bars, larger and hotter in four steps as the stacks rise (`FLOW_TIERS` in `src/constants/hud.ts`), and hides it with no stacks.

## Stage arc: crystal defense, level 1 to 30 in 5 minutes

Owner decision of 28 November 2026: a stage is a defense of the Warp crystal at its center, replacing the road of areas, packs, rooms and Rift Surges.
Since 29 November 2026 it lasts 5 minutes (`DEFENSE_SECONDS`, 300), with the same foes as the first 10 minute stage coming twice as fast.
Every clock anchor is a share of the stage, from 0 at the start to 1 when the clock runs out (`shareAt` and `secondsAt` in `src/utils/defenseClock.ts`), so the stage length is one number.
Times below give the share and the clock time at 5 minutes.
The level, skill points, skills and run stats reset when a stage starts.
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
The wave runs 230 px to each side, deals 90% of a minion's max HP or 22% of an elite's before the hero's multipliers, launches them, mends 15% of the crystal and fills that hero's Flow.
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

Banners have a priority (`showBanner` in `src/game/banners.ts`): the end of the run ("Crystal held", "The Warp crystal shattered") first, then alarms ("The rifts tear open" and a fallen hero, "Kael has fallen" or "P2 has fallen" in co-op), then threats (the stage name, sides, big foes, enrages and the wave arena's waves), then the build (fusions, Resonance milestones, evolutions, shards), then notes ("Level N", sound on or off, the training ground).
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

A fallen hero stands up at the crystal with full HP and 2 s of guard after 3 x 1.3^falls seconds, at most 14 (`REVIVE`): 3, 3.9, 5.1, 6.6, 8.6, 11.1, then 14.
The countdown shows over the fallen hero.
Falls count per player in co-op.

### Experience and cards

In a stage each level costs 30% more experience than the last: `XP_CURVE` is `15 x 1.3^(level - 1)`, rounded, so level 1 costs 15, level 15 costs 589 and level 29 costs 23,139.
The wave arena keeps a linear curve, `120 + 80 x (level - 1)` (`ARENA_XP_CURVE`), eight times the old one so its 30 waves reach about level 30; `xpToNext(level, arena)` in `src/utils/progression.ts` picks the curve.
Each pack carries the experience from the level band at the end of the last pack to the band at the time the next pack is due (`bandXp` in `src/utils/stageArc.ts`).
`xpBudget` shares it over the pack's foes in proportion to their strength (`foeStrength`: the hits a hero on the band needs to fell the foe), so elites and foes from newer ladder steps give more.
A hero who kills everything follows the level band; foes left alive leave the hero behind it.
A big foe adds the band's experience over a share of the clock (`BIG_FOE_XP_SHARE`): 2% (6 s) for an elite, 4.2% (12.5 s) for the mini boss and 6.7% (20 s) for the boss.
The swarm adds 5% of the clock's experience on top ("The swarm").
Summoned adds give a tenth of a level each times their share (`FOE_BAND.summonXpOfLevel`).
Cards open 0.35 s after a level up that gives a point (`PICK_DELAY_SECONDS`), and after a big foe falls.
The picks of `PICK_LEVELS` fall at even steps of the clock, one every 25 s ("Pick budget").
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
| Sunlit Ruins | Kind Sun | foes hit x0.6 |
| Storm Marsh | Swarming Fen | x1.3 foes a second |
| Cinder Foundry | Hot Forge | foes HP x0.8, damage x1.2 |
| Frostglass Caverns | Hard Ice | foes HP x1.25, damage x0.85 |
| Thunderhead Skyway | Storm Front | foes act x1.15 faster |
| Drowned Archive | Gilded Pages | an elite every 15th foe |
| Moonlit Ruins | Gloam Tithe | gold x1.5, hearts x0.5 |
| Veil Spires | Torn Veil | an elite every 10th foe |
| Blightroot Hollow | Rot Bloom | no hearts |
| Abyss Citadel | Black Sun | foes act x1.2 faster |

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

## Experience and picks

- In a stage the cards open 0.35 s after a level up that gives a point, and when a big foe falls. In the wave arena they open when a wave is cleared.
- A pick deals 3 cards, 4 with luck, without repeats (`dealCards` in `src/utils/cards.ts`).
- Whenever both are open, one card is a new skill and one is the next rank of a held skill, so every pick weighs wide against deep. The other cards are drawn by weight (`CARD_WEIGHT`).
- Every card of a pick answers a different threat while the pool allows it (owner decision, 3 December 2026): a skill card's lane is its main role (Crowd, Boss, Air or Survival), and every other card shares one lane, so taking one card leaves the threats of the others unanswered. When no card of a new lane is left, the draw takes any card.
- The card shows its lane at the right of its top bar; the skill's second role is no longer shown.
- Picks have no prerequisites; once an ultimate skill is held no other ultimate skill is dealt.
- Every run starts with 2 rerolls, 2 skips and 1 banish. Reroll deals new cards without the ones shown. Skip spends the point for nothing. Banish removes one card from the run and deals again.
- When nothing is left to offer, Second Wind fills the cards.

## Pick budget

One stage runs from level 1 to 30 (`docs/pick-pacing.md`).
A stage gives 12 picks (`STAGE_PICKS` in `src/constants/growth.ts`), at the hero levels the band reaches in the middle of even steps of the clock (`PICK_LEVELS` in `src/utils/cardSupply.ts`, read by `picksAtLevel`): 4, 8, 11, 14, 16, 19, 20, 22, 24, 26, 28 and 29.
That is one every 25 seconds of a 5 minute stage, the first at 0:12.
From 29 November to 3 December 2026 a stage gave 26 picks, about one every 11 s, which the owner found spammy.
Until 29 November 2026 a pick came every level up to 30, then every second level, plus milestones at 50, 75 and 99: 66 picks.

| Levels | Picks | Open slots | What the cards offer |
| --- | --- | --- | --- |
| 2 to 9 | 2 | 4, 5th at 10 | new skills, then their ranks |
| 10 to 19 | 4 | 5, 6th at 20 | a new skill per slot opened, ranks |
| 20 to 30 | 6 | 6 | ranks, charge ranks, attunements |
| Total | 12 | | |

Charge ranks and attunements can be dealt at any level, by weight.

The wave arena (solo waves and co-op) has its own schedule (`picksBetween(from, to, arena)`): a pick every level.
There a fall ends the run and the cards open only when a wave is cleared, so the picks never felt spammy, and the stage schedule left its early waves short of skills.
A full 30-wave run reaches about level 30, which is 29 picks.

Card kinds and their supply:

| Card | Weight | Steps | When it is dealt |
| --- | --- | --- | --- |
| New skill | 100 | rank 1 | an open slot is free and the skill is available |
| Skill rank | 14 | ranks 2 and 3 | the skill is held below rank 3; the card shows one figure line, from the first value the rank passes to the last, and the newest effect it adds (`rankCardLine` in `src/utils/cardLine.ts`) |
| Deeper Charge | 10 | 6 | solo play; each rank makes the charged skill (held J) deal +15% and charge 6% faster |
| Attunement | 8 | 3 per element | the hero ranks in that element; each level adds +3 Resonance |
| Rift Art level | 45 | 2 to 5 | an Art is held |

Mastery is no longer a card: it comes only from chests, on a skill at its top rank, evolved or not (4 levels, each +5% attack and ability power and +2 Resonance in its element, `MASTERY`).
Honing was removed from the game on 29 November 2026.

Supply in a stage: 6 slots of 3 ranks give 18 skill cards for 12 picks, plus 6 charge ranks in solo play and up to 15 attunements.
Picks alone cannot take every skill to its top rank, so each pick chooses between a deeper skill and a wider build.
Chests add random ranks on top, which is why a stage holds them to about 5 ("Chests").
With a new save's 5 skills open, the skills give 15 cards, plus the charge ranks in solo play and the attunements.
Rift Arts are not counted, since they no longer carry between stages.
When a pick has nothing left for a card, Second Wind fills it.

The skill pool takes an availability filter: `CardView.isAvailable(skillId)` in `src/utils/cards.ts`, all skills when not given.
The game passes `isSkillOpen`, so a new save deals each hero's five starting skills only (`docs/unlocks.md`).

## Skill cards and evolutions

The method and tables below measured the rules before 29 November 2026: a skill level per card, 75 picks over 30 waves, Mastery and Honing cards and charms.
They no longer describe the game.
A pick-policy comparison in `agent-studio/playtest/fun/growth/` is being added to replace them.

Target (`docs/skill-design.md`): over a full run, a player who takes the best card each time and uses no tools evolves 1 to 2 skills (median); a player who steers with skips, banishes and rerolls evolves 3 (median), and 4 or more in under 10% of runs.

Method: `docs/growth-review/skill-sim.mts` plays 2,000 full 30-wave runs per case with the game's own `dealCards`, `rollChest` and `readyEvolutions`.
Picks come from the experience of every foe of every wave (levels 2, 14, 35 and 76 after waves 1, 10, 20 and 29: 75 picks), chests from each elite, mini boss and the wave 20 Warden at the wave they drop, with no luck and the four starting charms in 3 charm slots.
The hero is synthetic: 20 skills, 2 of them ultimates, with partners either in mutual pairs or a random cycle (the designers choose; both are reported).
The greedy player knows no partners and uses no tools: a new skill while a slot is free, then the highest skill level, then a charm.
The steering player knows every partner: it raises skills whose partner it holds (and partners to level 4), takes new skills that complete a pair, and otherwise rerolls, then banishes a lone new skill, then skips once it holds four skills.

Results with the weights of that time (new skill 100, skill level 9, starting tools 2 rerolls, 2 skips, 1 banish):

| Player | Partners | Median | 4 or more | 0 / 1 / 2 / 3 / 4 / 5 evolutions, of 2,000 |
| --- | --- | --- | --- | --- |
| Greedy | pairs | 2 | 3.4% | 254 / 427 / 868 / 383 / 66 / 2 |
| Greedy | cycle | 2 | 2.0% | 48 / 545 / 906 / 461 / 39 / 1 |
| Steering | pairs | 3 | 12.8% | 6 / 111 / 641 / 987 / 249 / 6 |
| Steering | cycle | 3 | 11.0% | 1 / 74 / 546 / 1160 / 212 / 7 |

The skill level weight was 6 until 11 November 2026, when the owner asked for held skills to come up a little more often so more of them evolve; at 6 the steering player evolved 4 or more in 7.6% to 9.5% of runs.

The first evolution comes at wave 24 (median): most skills reach level 8 late, since the next level of a held skill is a rare card.
The skill level weight is the lever: at 20, steering players evolved 4 or more in 38% of runs; at 8 it was 10%.
Rerolls matter little; knowing partners is what steering buys.
With every pick tool bought in the Armory (5, 5, 3, before the Armory's levels changed) the simulated steering player evolves 2 to 3 (median), 4 or more in 4 to 6%, since its skips spend points; a sharper player would do better.

## Chests

- In the wave arena, dropped by every elite, each mini boss and the wave 20 boss.
- In a stage, the elite called at 16% (0:48) and the mini boss always drop one; any other elite drops one only every fifteenth elite killed (`STAGE_CHEST.eliteEvery` in `src/constants/defense.ts`, `eliteLeavesChest` in `src/game/adventure/defense.ts`).
  With a chest from every elite, a stage gave about 45 chests and about 50 random ranks, which filled every held skill by about 7:15, so the picks did not matter.
  Every third elite gave about 17 chests; since 3 December 2026 every fifteenth elite gives about 5, so with 12 picks the cards still decide the build.
- Touching the chest opens it.
- From wave 8, a chest evolves one skill if any is ready (at rank 3 with its partner held at rank 2 or more, which are levels 8 and 4, `EVOLVE_PARTNER_LEVEL`).
- Otherwise it gives 1 upgrade, 3 with chance `0.10 x luck`, 5 with chance `0.03 x luck` (`rollChest` in `src/utils/chests.ts`).
  Each upgrade is one of: a random held skill below its top rank raised by one rank, a Mastery level on a skill at its top rank, or a held Rift Art's next level.
  With nothing to raise it heals fully.
- Chests are the only source of Mastery.
- Opening never pauses the game, so chests add no stops to those of the level-up picks.
  The rewards apply at once, with the chest sound and a burst of gold.
  A small panel under the hero's bars lists what changed, one row per reward, for 3.5 seconds of play plus 0.8 for each reward after the first, then fades (`CHEST_NOTICE` in `src/constants/growth.ts`, `src/ui/chest/chestNotice.ts`).
  The pause menu and the level-up cards hold that time, since the run clock stops under them.
  A newer chest replaces the panel, and chests one hero opens in the same step share it.
  An evolution keeps its own celebration on the hero: a floor ring, rising stars, the evolution's name as a banner and the level-up sound, none of which pause the game.

## Waves

`src/constants/waves.ts` and `src/utils/waves.ts`.

- Still 30 waves in the same five eras with the same foes, mini bosses at 5, 10, 15 and 25, the Warden at 20 and the Abyss Sovereign at 30 (`BOSSES` in `src/constants/waves.ts`). After the Sovereign falls The Unblinking comes through (`FINALE`); a hero who falls to it has still cleared the stage.
- A wave has a quota of foes, `round(3 x 1.11^(wave - 1))` (3 at wave 1, 62 at wave 30), that stream in through rifts. At most `min(2 + ceil(0.6 x wave), 22)` stand at once; a new rift opens 0.35 s after a place frees. The wave ends when the quota is dead.
- Mini boss waves bring the mini boss with a stream of flyers (the quota less one); boss waves bring the Warden with a stream of half the quota.
- Rifts open away from every hero and spread from the foes and rifts already there. Minions standing their ground ease apart so a crowd stays readable.
- Minions hold ranks around whoever they are after, a hero or the crystal, and take turns to attack (`src/game/enemies/formation.ts`, numbers in `FORMATION`).
  2 may attack one target at a time, 3 from 35% of the stage and 4 from 70%, and 2 while a mini boss or boss stands.
  The rest stand just outside reach, two in front and the others behind, each at its own spacing and pace.
  Turns start 0.22 to 0.55 s apart, so no two wind-ups begin together.
- Foe HP grows by x1.125 per wave (about x30 at wave 30); mini bosses have x3 and bosses x6 on top. Experience grows by x1.07 per wave. Damage keeps its slow linear growth.
- From wave 3, waves divisible by 3 that are not boss waves bring one elite halfway through the stream: a normal foe of the era with x3 HP, x3 experience, x2 coins and a gold ring with a glint, which drops a chest.
- Coins per run stay about where they are today (`docs/meta-progress.md`), so drops per foe shrink as foes multiply.
- Experience orbs grow with the wave, so a kill drops as many orbs late as early; with many orbs about, kills drop fewer, and past 60 they join the nearest orb. Kill bursts of light and particles shrink when many foes fall at once.

## End of run screen

- Every hit is recorded by source (`src/game/damageLedger.ts`): total damage, the time the source was first held.
- The result screen shows the hero's portrait with the grade, then time, level, foes and damage with the best run beside each, what the run gained, the three unlocks closest to opening, and the six top sources of damage with a bar, the damage and its share.
- The first clear of the Abyss Citadel shows the ending before the result screen (`src/ui/menu/endingScreen.ts`, its lines in `src/constants/ending.ts`); it is kept with the hero and the time, and the Codex shows it again.
- Sources are named after the hero: "Kael's attacks", "Kael's abilities", "Ultimate", and the names of skills that dealt hits on their own (their evolution's name once evolved).

## Discovery

Owner request on 7 November 2026: not everything is there on day one, and the game keeps much of it a mystery, like Vampire Survivors.
A new player starts with four charms (Might, Haste, Vigor, Insight) and three charm slots; every skill can be dealt from the first run.
Every other charm and charm slot unlocks when a goal is met; the Codex in the main menu shows locked ones as silhouettes with a short cryptic hint, and a few as "???".
Until the player has made an evolution once, its card and Codex entry name only the partner's element ("Evolves with a Frost skill").
A card names an evolution only when the hero holds a skill that could be its partner.
The goals, their exact rules and the pacing are in `docs/unlocks.md`.

## Ownership while building

- Core (build state, cards and pick screen, charms, hero growth, Flow, chests, Armory, the skill framework): `src/game/build/`, `src/game/skills/`, `src/utils/build.ts`, `src/utils/cards.ts`, `src/ui/skills/`, `src/ui/chest/`, HUD.
- Each hero's skills: `src/heroes/<id>/constants/skills/`, `src/heroes/<id>/game/skills/`, `src/heroes/<id>/ui/icons/` (`docs/skill-design.md`, `docs/hero-module.md`).
- Waves: `src/utils/waves.ts`, `src/game/waves.ts`, `src/constants/waves.ts`, enemy spawning, elites, coins.
- Results: `src/game/damageLedger.ts`, the `source` of every `dealDamage` call, damage numbers, the result screen.
