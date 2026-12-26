import { HERO_HUNT_RANGE, HUNT, MARCH } from "../../constants/defense";
import type { Enemy } from "../../types/enemy";
import { clamp, lerp } from "../../utils/math";
import { isRiftGate } from "../../utils/riftGate";
import { kindOf } from "../enemies/kinds";
import { eventPace } from "../events/moods";
import { game, hero } from "../state";
import { defense, stagePace } from "./defense";

const HERO_HEIGHT_WEIGHT = 0.5;
const provokedUntil = new WeakMap<Enemy, number>();
const hunters = new WeakSet<Enemy>();

const heroStands = (): boolean => hero.state !== "dead";

export function provoke(e: Enemy): void {
  if (heroStands()) provokedUntil.set(e, game.t + HUNT.provokedSeconds);
}

function huntRange(e: Enemy): number {
  if ((provokedUntil.get(e) ?? 0) > game.t) return HUNT.provokedRange;
  return HERO_HUNT_RANGE[e.rank] * (hunters.has(e) ? HUNT.keep : 1);
}

const gapTo = (e: Enemy): number => Math.abs(hero.x - e.x) + Math.abs(hero.y - e.y) * HERO_HEIGHT_WEIGHT;

const inRange = (e: Enemy): boolean => heroStands() && gapTo(e) <= huntRange(e);

const provoked = (e: Enemy): number => provokedUntil.get(e) ?? 0;

let chosenAt = "";
let chosen = new Set<Enemy>();

function claimOrder(a: Enemy, b: Enemy): number {
  const byKept = Number(hunters.has(b)) - Number(hunters.has(a));
  return byKept !== 0 ? byKept : gapTo(a) - gapTo(b);
}

function chooseHunters(): Set<Enemy> {
  const now = `${defense?.id}:${game.t}`;
  if (chosenAt === now) return chosen;
  chosenAt = now;
  const minions = game.enemies.filter((e) => e.hp > 0 && e.rank === "minion" && !isRiftGate(e) && inRange(e));
  const angry = minions.filter((e) => provoked(e) > game.t);
  const rest = minions.filter((e) => provoked(e) <= game.t).sort(claimOrder);
  chosen = new Set([...angry, ...rest.slice(0, Math.max(0, HUNT.most - angry.length))]);
  return chosen;
}

export function huntsHero(e: Enemy): boolean {
  const hunts = e.rank === "minion" ? chooseHunters().has(e) : inRange(e);
  if (hunts) hunters.add(e);
  else hunters.delete(e);
  return hunts;
}

const marches = (e: Enemy): boolean =>
  e.rank === "minion" &&
  !isRiftGate(e) &&
  e.state === kindOf(e.type).rest &&
  !e.air &&
  e.stun <= 0 &&
  e.stagger <= 0 &&
  e.halt <= 0;

function marchPace(e: Enemy): number {
  const run = defense;
  if (!run || run.end || !marches(e)) return 1;
  const toCrystal = Math.abs(e.x - run.crystal.x);
  const gap = heroStands() ? Math.min(toCrystal, Math.abs(e.x - hero.x)) : toCrystal;
  const speed = lerp(MARCH.closing, MARCH.speed, clamp((gap - MARCH.from) / (MARCH.fullAt - MARCH.from)));
  const full = clamp(speed / Math.max(MARCH.slowest, Math.abs(e.vx)), 1, MARCH.most);
  return 1 + (full - 1) * clamp((gap - MARCH.from) / MARCH.ease);
}

export const stageFoePace = (e: Enemy): number => stagePace() * eventPace(e) * marchPace(e);
