# Pick pacing

A solo run is one stage, from level 1 to 30 (`docs/growth-design.md`, "Stage arc").
The levels in `PICK_SCHEDULE` (`src/constants/growth.ts`) give a choice, and the choices wait in `progress.picks` while the hero fights.
In a stage, the cards open 0.35 seconds after a level up that gives a pick (`PICK_DELAY_SECONDS` in `src/constants/defense.ts`), and when a big foe falls.
The game pauses while the cards are open.
A level up that gives a pick shows the "Level N" banner (when no other banner is showing) with a chime and a burst; any other level up shows only a soft ring at the hero's feet.

## The schedule

| Level | Choice | Stage clock on the level band |
| --- | --- | --- |
| 3 | technique | about 0:08 |
| 5 | technique | about 0:18 |
| 8 | class | about 0:40 |
| 10 to 20, every second level | technique | 0:52 to 2:35 |
| 22 | ascension | about 3:05, before the boss |
| 25 and 28 | technique | about 3:50 and 4:30 |

The clock times are read off the level band's anchors in `docs/growth-design.md` (7.2 at 0:30, 13.1 at 1:15, 18.5 at 2:15, 23.8 at 3:30, 27 at 4:15, 30 at 5:00), straight between them.

That is ten techniques, one class and one ascension in a stage.
Experience in a stage is budgeted by the clock so that a hero who kills everything follows the level band (`docs/growth-design.md`), and each level costs 30% more than the last, so the early picks come close together and the late ones spread out.
Experience drops as orbs; left orbs fly to the hero, so none is lost.

## How the techniques run out

A hero has six base techniques and six for each class, one of them a secret opened at Class Mastery 2, and each has two ranks.
After the class pick a hand draws from the six base techniques and the class's own, so ten technique picks cannot take every technique to rank 2.
Chests raise held techniques to rank 2 at random, so they deepen a build without widening it.
When fewer than three techniques are left to deal, one rest card fills the hand (`docs/growth-design.md`, "Picks").
