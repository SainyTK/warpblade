import type { UnlockDef } from "../../types/unlock";

export const skillUnlockId = (skill: string): string => `skill:${skill}`;
export const STARTER_SKILLS: Readonly<Record<string, readonly string[]>> = {};
export const SKILL_UNLOCKS: readonly UnlockDef[] = [];
