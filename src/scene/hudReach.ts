let reach = 0;

export function setHudReach(artRows: number): void {
  reach = Math.max(0, Math.ceil(artRows));
}

export const hudReach = (): number => reach;
