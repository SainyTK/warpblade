import "../heroes";
import { ascend, kit, rankStep, resetForm, takeForm } from "../combat";
import { RANKS } from "../constants/duel";
import { KEYMAP } from "../constants/input";
import { MAX_FRAME, STEP } from "../constants/stage";
import { preloadFoeArt } from "../foeArt";
import { beginAdventure, heroCameraX, startAdventureAt } from "../game/adventure";
import { press, release } from "../game/input";
import { gainXp } from "../game/progress";
import { resetRun } from "../game/run";
import { game, hero, progress, setCharacter } from "../game/state";
import { stepGame } from "../game/step";
import { beginTraining } from "../game/training";
import { CHARACTERS } from "../heroes/roster";
import type { StageId } from "../types/campaign";
import type { InputAction } from "../types/input";
import { byId } from "../ui/dom";
import { paintScene } from "../ui/gameCanvas";
import { formsOf } from "../utils/forms";
import { xpToReach } from "../utils/progression";

/**
 * A bare room for one hero in one class, with no menus: `?hero=kael&form=prism&stage=prologue&level=12`. Without a
 * stage it is the training ground. `duelLab.step(n)` runs steps by hand while `duelLab.paused` is true.
 */
const params = new URLSearchParams(location.search);
const character = CHARACTERS.find((c) => c.id === params.get("hero")) ?? CHARACTERS[0];
const form = formsOf(character).find((f) => f.id === params.get("form"))?.id ?? "base";
const stage = params.get("stage") as StageId | null;
const read = byId("read");

function begin(): void {
  setCharacter(character);
  resetRun("");
  if (stage) {
    beginAdventure(stage, false);
    startAdventureAt(1);
  } else {
    beginTraining();
  }
  const level = Number(params.get("level") ?? 1);
  if (level > 1) {
    gainXp(xpToReach(level) + 1);
  }
  progress.picks = [];
  resetForm(form);
}

function paint(): void {
  paintScene(heroCameraX());
  const gauge = kit().gauge();
  read.textContent = [
    `${character.name} ${form}  HP ${Math.round(hero.hp)}  Energy ${Math.round(hero.energy)}  Burst ${Math.round(hero.burst)}`,
    `${gauge.label} ${gauge.value.toFixed(1)} / ${gauge.max}  Rank ${RANKS[rankStep()]}  Evades ${hero.evades}`,
    `Level ${progress.level}  Kills ${game.kills}  Foes ${game.enemies.length}  Move ${hero.run?.id ?? hero.state}`,
  ].join("\n");
}

const lab = {
  paused: params.has("paused"),
  ready: false,
  begin,
  paint,
  step(count: number): void {
    for (let i = 0; i < count; i++) {
      progress.picks = [];
      if (game.mode === "pick") {
        game.mode = "play";
      }
      stepGame();
    }
  },
  press,
  release,
  takeForm,
  ascend,
  game,
  hero,
  progress,
};
Object.assign(window, { duelLab: lab });

const keys: Readonly<Record<string, InputAction>> = KEYMAP;
addEventListener("keydown", (ev) => {
  const action = keys[ev.code];
  if (action && !ev.repeat) {
    press(action);
  }
});
addEventListener("keyup", (ev) => {
  const action = keys[ev.code];
  if (action) {
    release(action);
  }
});

await preloadFoeArt();
begin();
paint();
lab.ready = true;
let last = performance.now();
let owed = 0;

function frame(now: number): void {
  owed += Math.min(MAX_FRAME, (now - last) / 1000);
  last = now;
  if (lab.paused) {
    owed = 0;
  }
  while (owed >= STEP) {
    owed -= STEP;
    lab.step(1);
  }
  if (!lab.paused) {
    paint();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
