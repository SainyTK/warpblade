export const levelRow = <T>(rows: readonly T[], level: number): T =>
  rows[Math.max(0, Math.min(rows.length, level) - 1)];
