import { DAILY } from "../constants/daily";
import { STAGE_ORDER } from "../constants/stageGraph";
import { CHARACTERS } from "../heroes/roster";
import { loadDaily, saveDaily } from "../services/dailyStorage";
import { type DailyRift, dailyRift, dayKey, nextDay } from "../utils/daily";
import { count, isRecord } from "../utils/saveFields";
import { addCoins } from "./meta";

interface DailyLog {
  day: string;
  streak: number;
  tries: number;
  best: number;
}

function parse(raw: unknown): DailyLog {
  const saved = isRecord(raw) ? raw : {};
  return {
    day: typeof saved.day === "string" ? saved.day : "",
    streak: count(saved.streak),
    tries: count(saved.tries),
    best: count(saved.best),
  };
}

let log = parse(loadDaily());

export const today = (): DailyRift =>
  dailyRift(
    dayKey(new Date()),
    CHARACTERS.map((c) => c.id),
    STAGE_ORDER,
  );

export const dailyDone = (): boolean => log.day === today().key;

export const dailyStreak = (): number => {
  const { key } = today();
  return log.day === key || (log.day !== "" && nextDay(log.day, key)) ? log.streak : 0;
};

export const dailyPay = (streak: number): number => DAILY.pay + DAILY.perDay * Math.min(DAILY.mostDays, streak - 1);

export function finishDaily(key: string): { streak: number; pay: number } | null {
  if (log.day === key) {
    return null;
  }
  const streak = log.day !== "" && nextDay(log.day, key) ? log.streak + 1 : 1;
  log = { ...log, day: key, streak, best: Math.max(log.best, streak) };
  saveDaily(log);
  const pay = dailyPay(streak);
  addCoins(pay);
  return { streak, pay };
}
