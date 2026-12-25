import type { StageAround } from "../../types/coop";

let around: StageAround | null = null;

export const guestStage = (): StageAround | null => around;

export function setGuestStage(next: StageAround | null): void {
  around = next;
}
