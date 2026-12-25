import { tellGauge, tellMoments } from "../../combat";
import { HOST_AWAY_MS, PING_MS, QUIET_LIMIT_MS, WAITING_FILL } from "../../constants/coop";
import { VOLUME_STEPS } from "../../constants/settings";
import { GAME_VERSION } from "../../constants/sitePages";
import { MAX_FRAME } from "../../constants/stage";
import { CHARACTERS } from "../../heroes/roster";
import { moveWorld } from "../../scene/drawWorld";
import { prepareScenery, turnLook } from "../../scene/scenery";
import { type GuestLink, joinRoom } from "../../services/coop/guestLink";
import { loadHeroChoice } from "../../services/heroChoice";
import { recordFeat, startRunAchievements } from "../../store/achievements";
import { postNote, resetRoom, roomView, updateRoom } from "../../store/coop";
import { ownLoadout } from "../../store/loadout";
import { addCoins, onMetaChange } from "../../store/meta";
import { settings } from "../../store/settings";
import { heroUnlocked, startRunUnlocks } from "../../store/unlocks";
import type { GuestHud, HostMessage } from "../../types/coop";
import type { Enemy } from "../../types/enemy";
import { followScene } from "../../ui/backdropView";
import { syncCoopStatus } from "../../ui/coop/coopStatus";
import { drawDangerGlow } from "../../ui/dangerGlow";
import { paintFill, paintImage } from "../../ui/gameCanvas";
import { updateHud } from "../../ui/hud";
import { leaveMenu } from "../../ui/menu/menuActions";
import { isMenuOpen, openMenu } from "../../ui/menu/menuState";
import { setPickSource, syncPickDialog } from "../../ui/pick/pickDialog";
import { syncTouch } from "../../ui/touch/bindTouch";
import { leftNote } from "../../utils/roomNotes";
import { fromWire } from "../../utils/wire";
import { setFrameDriver } from "../frameDriver";
import { releaseAll, watchInput } from "../input";
import { updateDanger } from "../lowHealth";
import { answerPick } from "../progress";
import { resetRun } from "../run";
import { reportRun } from "../runEnd";
import { recordStageResult, withGuestMastery } from "../runReport";
import { seatMemories } from "../seatMemory";
import { character, game, hero, progress, setCharacter } from "../state";
import { setGuestCrystal } from "./guestCrystal";
import { setGuestStage } from "./guestStage";
import { writeAnswer } from "./readPick";

const HOST_LEFT = "The host left, so the room has closed.";
/** added to the reason a room closed when it closed during a run, whose coins this player keeps */
const COINS_KEPT = "Coins you picked up are in your bank.";

/** A seat in a room hosted elsewhere: keys go to the host, the host's picture and HUD come back. */
export class GuestSession {
  private link: GuestLink | null = null;
  private hud: GuestHud | null = null;
  /** when the last HUD came */
  private hudAt = 0;
  /** a card was sent and the host has not yet answered with fewer picks */
  private sentPicks = -1;
  private video: HTMLVideoElement | null = null;
  private pinger = 0;
  private lastHeard = 0;
  /** when the last display frame ran, for the low health glow's fade */
  private lastFrame = 0;
  private playing = false;
  private closed = false;
  /** stops telling the host about purchases and unlocks */
  private unwatchLoadout: () => void = () => undefined;

  /** join the room with this code; rejects with a reason a player can read */
  async join(code: string): Promise<void> {
    updateRoom({ phase: "connecting", role: "guest", code, error: "", note: "" });
    this.link = await joinRoom(code, {
      message: (msg) => this.receive(msg),
      stream: (media) => this.show(media),
      lost: (reason) => this.close(reason),
    });
    if (this.closed) {
      this.link.close();
      return;
    }
    this.lastHeard = performance.now();
    this.link.send({ t: "hello", hero: character.id, loadout: ownLoadout(), version: GAME_VERSION });
    this.pinger = window.setInterval(() => this.ping(), PING_MS);
    addEventListener("pagehide", this.onPageHide);
    // the Armory is open between runs too, and the next run should wear what this player buys and unlocks
    this.unwatchLoadout = onMetaChange(() => this.link?.send({ t: "loadout", loadout: ownLoadout() }));
  }

  private readonly onPageHide = (): void => this.close();

  private ping(): void {
    this.link?.send({ t: "ping" });
    if (performance.now() - this.lastHeard > QUIET_LIMIT_MS) this.close("Lost the connection to the host.");
  }

  /** this player's hero for the next run */
  chooseHero(id: string): void {
    this.link?.send({ t: "hero", hero: id });
  }

  private receive(msg: HostMessage): void {
    // the link lingers a moment after leaving so the goodbye can go out; what arrives then is for a room that is gone
    if (this.closed) return;
    this.lastHeard = performance.now();
    switch (msg.t) {
      case "welcome":
        updateRoom({ phase: "lobby", you: msg.slot });
        break;
      case "refuse":
        this.close(msg.reason);
        break;
      case "lobby":
        // someone joining makes a note about someone leaving old news
        if (msg.seats.length > roomView().seats.length) updateRoom({ seats: msg.seats, note: "" });
        else updateRoom({ seats: msg.seats });
        break;
      case "left":
        postNote(leftNote(msg.slot));
        break;
      case "probe":
        this.link?.send({ t: "probe", at: msg.at });
        break;
      case "start":
        this.startRun();
        break;
      case "hud":
        this.hud = msg.hud;
        this.hudAt = performance.now();
        break;
      case "feat":
        recordFeat(msg.feat);
        break;
      case "end":
        this.endRun(msg.coins);
        // the host left mid-run: the room is gone, so there is no room to go back to
        if (msg.outcome === "left") return this.close(HOST_LEFT, true);
        reportRun({
          outcome: msg.outcome,
          stage: recordStageResult(msg.stage, msg.report),
          coins: msg.coins,
          report: withGuestMastery(msg.report, msg.stage, msg.outcome),
        });
        updateRoom({ phase: "lobby" });
        break;
      case "closed":
        this.close(HOST_LEFT);
        break;
    }
  }

  private startRun(): void {
    this.playing = true;
    startRunAchievements();
    startRunUnlocks();
    this.hud = null;
    this.hudAt = performance.now();
    this.sentPicks = -1;
    watchInput((a, d) => this.link?.send({ t: "key", a, d }));
    setPickSource({
      // the cards step aside while the pause menu is open, since the room plays on under it
      waiting: () =>
        game.mode === "pick" &&
        progress.picks.length > 0 &&
        this.sentPicks < 0 &&
        roomView().choosing.includes(roomView().you) &&
        !isMenuOpen(),
      answer: (answer) => {
        // a take, skip or leave waits for the host; a reroll or banish is spent here too, so the cards are dealt again
        // at once with the right counts until the host's next HUD agrees
        if (answer.t === "take" || answer.t === "skip" || answer.t === "leave") this.sentPicks = progress.picks.length;
        else answerPick(answer);
        this.link?.send({ t: "pick", answer: writeAnswer(answer) });
      },
      stageRun: () => this.hud?.runId ?? null,
    });
    this.lastFrame = performance.now();
    setFrameDriver((now) => this.frame(now));
    updateRoom({ phase: "playing", note: "" });
    leaveMenu();
  }

  /** the host's stream plays in a hidden video; each frame copies it onto the game canvas */
  private show(media: MediaStream): void {
    this.video?.remove();
    const video = document.createElement("video");
    video.className = "coop-stream";
    video.playsInline = true;
    video.autoplay = true;
    video.srcObject = media;
    document.body.append(video);
    // browsers that refuse sound without a fresh tap play the picture muted until the next key or tap
    video.play().catch(() => {
      video.muted = true;
      video.play().catch(() => undefined);
      const unmute = (): void => {
        video.muted = !settings.sound;
      };
      addEventListener("pointerdown", unmute, { once: true });
      addEventListener("keydown", unmute, { once: true });
    });
    this.video = video;
  }

  private frame(now: number): void {
    const dt = Math.min(MAX_FRAME, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    const video = this.video;
    const pictured = video !== null && video.readyState >= 2;
    if (pictured) {
      paintImage(video);
      if (!video.muted || !settings.sound) video.muted = !settings.sound;
      video.volume = settings.volume / VOLUME_STEPS;
    }
    // until the host's picture arrives the canvas would still hold this browser's own solo scene, with one hero in it
    else paintFill(WAITING_FILL);
    if (this.hud) this.applyHud(this.hud);
    this.moveAround(dt);
    const hostAway = !pictured || now - this.hudAt > HOST_AWAY_MS;
    if (roomView().hostAway !== hostAway) updateRoom({ hostAway });
    updateDanger(dt);
    drawDangerGlow(true);
    updateHud();
    syncPickDialog();
    syncTouch(!isMenuOpen() && game.mode === "play" && !this.hud?.down);
    // the line sits where the pause menu opens, so it waits under the menu
    syncCoopStatus(!isMenuOpen());
  }

  private moveAround(dt: number): void {
    const around = this.hud?.around;
    if (!around) return;
    setGuestStage(around);
    if (game.mode === "pick") prepareScenery();
    turnLook(dt);
    moveWorld(around.cameraX, around.travel, around.areaShare);
    followScene();
  }

  /** this player's hero and the shared game as the host last told it, for the HUD and the cards */
  private applyHud(hud: GuestHud): void {
    seatMemories().forEach((m, i) => {
      const bag = hud.bags[i];
      if (bag !== null && bag !== undefined) m.load(fromWire(bag));
    });
    game.mode = hud.mode;
    game.wave = hud.wave;
    game.kills = hud.kills;
    game.clock = hud.clock;
    game.banner = hud.banner;
    game.enemies = hud.leader ? [hud.leader as Enemy] : [];
    setGuestCrystal(hud.crystal);
    tellGauge(hud.gauge);
    tellMoments(hud.moments);
    if (this.sentPicks >= 0 && (progress.picks.length !== this.sentPicks || game.mode !== "pick")) this.sentPicks = -1;
    const room = roomView();
    if (room.downed !== hud.down || room.choosing.join() !== hud.choosing.join() || room.status !== hud.status)
      updateRoom({ downed: hud.down, choosing: hud.choosing, status: hud.status });
  }

  /** the run is over: bank what this player picked up and put the scene back as solo play has it */
  private endRun(coins: number): void {
    if (!this.playing) return;
    this.playing = false;
    addCoins(coins);
    recordFeat({ kind: "banked", coins });
    setFrameDriver(null);
    syncCoopStatus(false);
    updateRoom({ downed: false, choosing: [], hostAway: false, status: "" });
    setGuestCrystal(null);
    setGuestStage(null);
    tellGauge(null);
    tellMoments(null);
    setPickSource(null);
    watchInput(null);
    releaseAll();
    this.video?.remove();
    this.video = null;
    this.hud = null;
    game.coins = 0;
    game.coinDrops = [];
    game.enemies = [];
    hero.state = "idle";
    setCharacter(CHARACTERS.find((c) => c.id === loadHeroChoice() && heroUnlocked(c.id)) ?? character);
    resetRun("");
    hero.inv = 0;
    game.mode = "play";
  }

  /** leave, or be told the room is gone: coins picked up so far are kept, and the reason says so */
  close(reason = "", banked = this.playing): void {
    if (this.closed) return;
    this.closed = true;
    const playing = this.playing;
    this.endRun(game.coins);
    window.clearInterval(this.pinger);
    removeEventListener("pagehide", this.onPageHide);
    this.unwatchLoadout();
    const link = this.link;
    // say goodbye so the host lets this place go at once, and give it a moment to leave before the link closes
    link?.send({ t: "bye" });
    window.setTimeout(() => link?.close(), 300);
    resetRoom(banked ? `${reason} ${COINS_KEPT}`.trim() : reason);
    if (reason || playing) openMenu("title", "coop");
  }
}
