export interface Vantage {
  covers(x: number, y: number): boolean;
  power: number;
}

const vantages = new Set<Vantage>();

export function raiseVantage(vantage: Vantage): void {
  vantages.add(vantage);
}

export function lowerVantage(vantage: Vantage): void {
  vantages.delete(vantage);
}

export function clearVantages(): void {
  vantages.clear();
}

export function vantagePower(x: number, y: number): number {
  let power = 1;
  for (const vantage of vantages) {
    if (vantage.covers(x, y)) {
      power = Math.max(power, vantage.power);
    }
  }
  return power;
}
