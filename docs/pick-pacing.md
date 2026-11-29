# Pick pacing

A solo run is one stage, from level 1 to 99 (`docs/growth-design.md`, "Stage arc").
Every level on the pick schedule gives the hero one skill point, and the points bank while the hero fights.
In a stage, the cards open 0.35 seconds after a level up that gives a point (`PICK_DELAY_SECONDS` in `src/constants/defense.ts`), and when a big foe falls.
The game pauses while the cards are open.
A level up that gives a point shows the "Level N" banner (when no other banner is showing) with a chime and a burst; any other level up shows only a soft ring at the hero's feet.

## How many picks a stage gives

- Experience in a stage is budgeted by the clock so that a hero who kills everything follows the level band: 22 at 10% of the stage (0:30), 42 at 25% (1:15), 60 at 45% (2:15), 78 at 70% (3:30), 89 at 85% (4:15) and 99 at the end of the 5 minutes (`docs/growth-design.md`).
  Each level costs 8% more experience than the last, so the band rises fast early and slows toward the top.
- Experience drops as orbs; left orbs fly to the hero, so none is lost.
- In a stage, only the levels in `PICK_LEVELS` give a pick: the 26 levels (`STAGE_PICKS`) the band reaches at even steps of the clock, from 9 to 97 (`docs/growth-design.md`, "Pick budget").
  A pick comes about every 11 seconds.
- A pick deals new skills, skill ranks, Deeper Charge ranks, Attunements and Rift Art levels (`dealCards` in `src/utils/cards.ts`).
  Whenever both are open, one card is a new skill and one is the next rank of a held skill.
  New skills wait for a slot opened by the level, and picks have no prerequisites.
- The wave arena (solo waves and co-op) keeps its own schedule (`ARENA_PICKS` in `src/constants/growth.ts`): a pick every level up to 30, then every second level.
  There the cards open only when a wave is cleared and a fall ends the run, so the picks never felt spammy, and the stage schedule left the early waves short of skills.
  The arena keeps the linear experience curve (`ARENA_XP_CURVE`, `15 + 10 x (level - 1)`) and its wave experience: a full 30-wave run reaches about level 84, which is 56 picks.

## Evolutions

A skill evolves in a chest, never on a card: from wave 8 (in a stage, from the band that wave matches, about level 25) a chest evolves one skill at rank 4 whose partner is held at rank 2 or more (`docs/skill-design.md`).
Evolutions belong to the run and reset with it; only the recipe (which partner a skill evolves with) is kept across runs.

## When cards run short

In a stage, 8 skill slots of 4 ranks give 32 skill cards for 26 picks, so picks alone cannot take every skill to its top rank.
Chests add random ranks too, which is why a stage drops a chest from only every third elite besides the called elite and the mini boss (`docs/growth-design.md`, "Chests").
A new save's 5 skills give 20 rank cards, and Deeper Charge ranks (solo) and Attunements add to them.
When a card is dealt with nothing left for it, Second Wind (`src/constants/boons.ts`) fills it and restores all HP and MP.
