import type { Bot } from "./types.ts";

export async function findBot(name: string): Promise<Bot> {
  const file: Record<string, Bot> = await import(`./${name}.ts`);
  const bot = file[name];
  if (!bot) {
    throw new Error(`bots/${name}.ts does not export ${name}`);
  }
  return bot;
}
