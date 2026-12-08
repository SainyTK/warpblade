export const TIDE = {
  id: "inkwave",
  levels: [
    { damage: 4, mark: 4, bonus: 0.11, roll: 58 },
    { damage: 5, mark: 5, bonus: 0.14, roll: 70 },
    { damage: 6.4, mark: 6, bonus: 0.17, roll: 82 },
    { damage: 8, mark: 7, bonus: 0.2, roll: 94 },
    { damage: 11, mark: 8, bonus: 0.23, roll: 106 },
  ],
  roll: { speed: 170, share: 0.4, spare: 14, height: 14 },
  bolt: { height: 20, grow: 0.12 },
} as const;
