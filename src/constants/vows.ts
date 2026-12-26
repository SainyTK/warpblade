import type { VowDef } from "../types/bond";

export const MOST_VOWS = 5;

export const VOWS: readonly VowDef[] = [
  { id: "heavyblows", name: "Heavy Blows", text: "Foes hit 30% harder.", pay: 0.15, rates: { foeDamage: 1.3 } },
  { id: "thickhides", name: "Thick Hides", text: "Foes have 30% more HP.", pay: 0.15, rates: { foeHp: 1.3 } },
  { id: "quickfeet", name: "Quick Feet", text: "Foes move and strike 15% faster.", pay: 0.2, rates: { foePace: 1.15 } },
  { id: "fullfield", name: "Full Field", text: "A third more foes come.", pay: 0.15, rates: { crowd: 1.33 } },
  { id: "gildedhost", name: "Gilded Host", text: "Twice the elites come.", pay: 0.15, rates: { elites: 2 } },
  {
    id: "thincrystal",
    name: "Thin Crystal",
    text: "The Warp crystal has half its HP.",
    pay: 0.2,
    rates: { crystalHp: 0.5 },
  },
  { id: "nohearts", name: "No Hearts", text: "Foes drop no hearts.", pay: 0.1, rates: { hearts: 0 } },
  { id: "glassoath", name: "Glass Oath", text: "You have half your HP.", pay: 0.25, rates: { heroHp: 0.5 } },
  {
    id: "silentcrystal",
    name: "Silent Crystal",
    text: "The Crystal Surge never charges.",
    pay: 0.1,
    trait: "silentCrystal",
  },
  { id: "fewwords", name: "Few Words", text: "Technique picks show two cards.", pay: 0.1, rates: { cards: -1 } },
  { id: "longfall", name: "Long Fall", text: "You lie twice as long after a fall.", pay: 0.1, rates: { revive: 2 } },
  {
    id: "angrylords",
    name: "Angry Lords",
    text: "Big foes have 35% more HP and enrage in half the time.",
    pay: 0.2,
    rates: { bigHp: 1.35, bigRage: 0.5 },
  },
];
