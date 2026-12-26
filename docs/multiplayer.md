# Co-op rooms

Up to four players play the same stage run together, each with their own hero.
A room plays the same mode as solo play: the same stages, Warp crystal, clock, bosses and result screen.
One player hosts a room from the start menu, and the room runs in that player's browser tab.
The others join with the room's five-letter code or an invite link, pick a hero (the same hero more than once is fine) and wait in the lobby.
The host picks Choose stage, which opens the solo stage screen; the stages open to the host are the ones the room can play, and choosing one starts the run for everyone.

## A camera for each player

Each player has their own camera, which follows their own hero as it does in solo play (`cameras` in `src/game/adventure/defense.ts`, keyed by place in the room).
Heroes can go anywhere on the field, so the room can split up and hold the West and the East at once.
The host's screen follows the host's hero, and each guest's stream follows that guest's hero.
The simulation never depends on whose view is drawn: hazards and scenery effects that only run near a camera run near any player's camera.
Hazards and boss shoves strike every standing hero.

## Where it comes from

The owner asked for this in issue #10 and pointed at [chocobo-racing-threejs](https://github.com/SainyTK/chocobo-racing-threejs).
That game's online rooms run in the creator's tab, guests connect to it over WebRTC, and a small signaling server introduces them.
Warpblade does the same, with one change: it uses [PeerJS](https://peerjs.com) and the free public PeerJS broker for the introduction.
That keeps the game a static site on Vercel with no server of ours, at the cost of relying on a third-party broker (see Known limits).
PeerJS is the game's only runtime dependency besides the fonts, and it loads only when a player hosts or joins a room.

## The host runs the game

The host's browser runs the one simulation, with every player's hero in it.
The game was written around a single hero held in module state (`hero`, `progress`, the hero's ropes, the input buffer and the kit parts' own memories).
Each of those pieces registers itself as per-player memory (`src/game/seatMemory.ts`), which avoided rewriting more than a hundred files to take a hero as an argument.
The host keeps a copy of that memory for every player and swaps a player's copy in before running or drawing their hero (`src/game/coop/hostRun.ts`).
Between steps the host's own hero is swapped in, so the host's keyboard, HUD and cards work exactly as in solo play.

The shared game code asks a small set of hooks which hero to act on (`src/game/coopHooks.ts`):

- each foe acts against the nearest standing hero, and so do coins, orbs and pickups;
- a foe's blow, shot or hazard strikes every standing hero it reaches, each one once;
- every effect remembers the hero who made it, so a thrown sword, a decoy or a Burst keeps hitting and following for its owner;
- the step runs each hero's update, afterimages and input ageing once per hero;
- the scene draws each hero and their thrown sword, a ring in the player's colour on the floor under each one so two of the same hero can be told apart, and a P1 to P4 tag in the same colour over each one, stacked when heroes stand together.

A hero's kit follows the same rule for its own state.
Any module-level state of a hero or its pose is registered with `rememberPerSeat`, so two players on the same hero each keep their own resources, timers and selected ability.
State a guest's HUD or touch buttons read (a meter, a charge, the selected ability) is sent to that guest with the rest of their hero's memory, so the guest's bars and tabs show their own hero.
State a guest never reads, such as sprites, pixel arrays, foes and effect lists, is registered host-only (`objectMemory(state, true)`).
Rings, projectiles and summons are host-side effects for every hero.
A module variable that holds per-hero state and is not registered would be shared between the heroes of a room.
The host also measures each guest's round trip with a probe on every heartbeat, and a kit that judges a press against a clock can read it from `heroInputLag()` (`src/game/coopHooks.ts`).

Solo play sets no hooks, so every one of those call sites behaves as before, and no network code is loaded or run.

## Guests send keys and watch a stream

A guest sends every key press and release to the host over a reliable WebRTC data channel, and the host feeds it into that player's input buffer.
The host streams each guest their own view of the game, plus the game's sound, as a WebRTC video call, drawn at 640 by 360 so each art pixel is a 2 by 2 block and the video's colour samples land on whole art pixels.
The host draws its own view on every display frame and one guest view per display frame at most, taking the guest whose view is most overdue, each at no more than the stream's 30 frames a second (`paintGuestView` in `src/game/coop/hostSession.ts`).
With one or two guests every guest view runs at 30 frames a second on a 60 Hz host, and with three guests each runs at about 20.
A view costs about 2 ms to draw with one hero on screen and about 6 ms with four, so a host's frame stays under 16 ms with four players.
The guest draws each video frame onto its own game canvas without smoothing.
The video opens at 2 Mbit/s (`STREAM.startKbps` in `src/constants/coop.ts`), so the first seconds of a run are sharp.
WebRTC would otherwise start near 300 kbit/s and ramp up.
Only Chromium-based browsers read that start hint; in Safari and Firefox a guest's first seconds can still look soft.
Fifteen times a second the host also sends each guest the per-player memory of their own hero, and the guest loads it into its own game state, so its HUD, touch controller and cards run on the game's own code.
The same message names the stage, its look and where the guest's camera stands (`StageAround` in `src/types/coop.ts`), and the guest paints the scene around the video from that, so it carries on past the picture's edges.

This differs from the reference, which sends the whole race state and interpolates it on every client.
Warpblade has more than a hundred effect types written as closures that move and draw themselves, plus particles and lights, and none of that can be sent as data without a rewrite of the renderer.
Streaming the picture shows guests every effect exactly as the host draws it, today, with no second renderer to keep in step.
The cost is video softness on a slow link and about one round trip plus a video frame of input delay for guests.

## Players who fall

A hero whose HP runs out lies down and is skipped by foes, coins and orbs.
Their status line reads "Standing up at the crystal".
Each fallen hero stands up at the crystal on their own countdown, which grows with their own falls (see "Revives" in `growth-design.md`).
The run ends when the crystal shatters, the stage boss falls or the clock runs out.
Each player past the first adds 40% more minions to every pack and tougher foes.

## Cards

Experience is shared: an orb picked up by anyone gives its experience to every hero, so the room levels together.
Each player still picks their own techniques, class and ascension, dealt from their own hero.
Cards open for every player with a pick waiting when anyone levels up and when a big foe falls, as in solo play.
The game pauses for everyone while those players choose, and each player may Leave a technique pick and keep it for later.
A player with nothing to choose reads "Waiting for P2 to pick".
Anyone may still open the pause menu, for instance to leave the room; open cards step aside under the menu and come back the same.
A chest goes to the first standing hero who touches it, and its rewards are that player's alone.
Opening one never pauses the room.
The panel that lists what it gave shows only on that player's screen, since it reads the last chest from the player's own hero memory.
A guest's choice travels to the host as a card id, and the host checks that the hero can still take it before applying it.

## Coins, the Armory and unlocks

Each player's hero plays with what that player bought in their own Armory and the secret techniques their Class Mastery has opened, since the guest sends its loadout (Armory levels switched on, secret techniques and pick tools) when it joins and again after each change, such as from the result screen between runs.
The host's Curse applies to the whole room.
Co-op runs count toward unlocks and achievements for every player: the host sends each guest the feats that count for them (`docs/unlocks.md`, Co-op).
Coins a hero picks up are theirs, and coins left on the floor at the end are split evenly.
When the run ends, every player banks their own coins in their own browser, records the stage result in their own stage records and sees the result screen, then goes back to the room for another run.

## More players, more foes

Each player past the first adds 40% more minions to every pack of a stage.
A co-op stage lets half again as many foes stand at once (`COOP_ALIVE_CAP_SCALE` in `src/constants/defense.ts`).
Each player past the first also adds a quarter to every minion's HP, half to a mini boss's and three fifths to a boss's.
The numbers live in `COOP_SCALING` in `src/constants/coop.ts`.

## Leaving

A guest who leaves, or whose tab closes, disappears from the field; the others read "P3 left the room" and play on.
Each side sends a heartbeat every 1.5 seconds and counts the other gone after six quiet seconds.
A guest who leaves or closes the tab also says goodbye, so the others read the note at once.
A host whose tab is hidden draws no frames but keeps the heartbeat going, and its guests read "Waiting for the host" until it comes back.
A guest who leaves mid-run from the pause menu banks their coins, goes back to the Co-op screen and reads "Coins you picked up are in your bank."
A host who leaves mid-run sees the run's result under the title "Left the room".
When the host leaves from the pause menu or closes the tab, the run ends for everyone, every guest banks their coins and reads "The host left, so the room has closed. Coins you picked up are in your bank."
In the lobby the same message has no line about coins.
A guest whose host goes quiet for six seconds reads "Lost the connection to the host." instead.
The pause menu in a room has Resume, Controls, Options and Leave room, and the game keeps running under it since the others are still fighting.

## Failure messages

- A wrong code: "No room has that code. Check it with the host."
- A full room: "That room is full: 4 players already."
- A room that is already playing: "That room is already playing. Join when the run ends."
- A different game version: "The host plays another version. Reload the page and try again."
- No broker: "Could not reach the room server. Check your connection and try again."
- No answer within 12 seconds: "The room did not answer. Check the code and try again."

## Files

- `src/game/seatMemory.ts` and `src/game/coopHooks.ts`: the seams in the shared game code.
- `src/game/coop/`: the host's run (`hostRun.ts`), the host and guest sessions, the session entry the menu loads on demand, player tags and pick ids.
- `src/services/coop/`: the PeerJS links for host and guest, the game stream and its sender tuning, and the error texts.
- `src/store/coop.ts`: the room as the interface sees it.
- `src/ui/menu/coopScreen.ts`, `coopActions.ts` and `joinFromInvite.ts`: the Co-op screen, the lobby and invite links.
- `src/ui/coop/coopStatus.ts`: the line under the pause button with the player's tag and why they wait.
- `src/utils/roomCode.ts`, `coopScaling.ts` and `wire.ts`: codes, foe scaling and state that survives JSON.

## Known limits and what is left for later

- The Expedition, the Hall of Lords, the Daily Rift, Vows and rift events are for solo play; a room plays stages, near side and far, in Normal or Hyper.
- The public PeerJS broker can be slow or down, and it only introduces players; a self-hosted PeerServer or the reference's Worker would remove that dependency.
- There is no TURN relay, so two players behind strict NATs (some mobile carriers) cannot connect; the reference relays through its Worker for that case.
- Guests feel about one round trip of input delay, since their hero moves on the host. Client-side prediction for the guest's own hero would hide it.
- The host's upload carries one video stream per guest, about 2.5 Mbit/s each at most, so a phone host on mobile data will struggle with three guests.
- Guests see the host's frame through a video codec, which softens fine pixels on a slow link. Sending the scene as data, as the reference does, needs effects that can be described as data first.
- A player cannot join a run already under way, and a guest who drops cannot rejoin the same run.
- Banners such as Level 5 are shared by the room and show for everyone; the ones about one player, such as a class or a fall, start with that player's tag.
- Hit-stop freezes the whole room, so a hit by any player pauses every hero for a moment.
  Mash bots spend 10% of play frozen alone and 25% with four Kaels; freezing only the striking hero and the foes it hit would need a step that runs heroes apart from the world.
- Players are named P1 to P4; picking a name is left for later.
- The foe scaling is a first guess that still needs tuning from real games with people on the stages.
- A screen shake from any player's fight shakes every player's view.
- The host's hero choice must be made in the lobby before Start; heroes cannot change during a run.
- A host who switches to another tab or app stalls the room for everyone until they come back. A phone may stop the heartbeat of a background tab altogether, and then the guests are let go after six seconds.
