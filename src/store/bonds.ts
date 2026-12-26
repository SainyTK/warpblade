import { PACTS } from "../constants/pacts";
import { VOWS } from "../constants/vows";
import type { RunRates } from "../types/armory";
import type { PactDef, PactId, Trait, VowDef, VowId } from "../types/bond";
import { withRates } from "../utils/rates";

let vows: readonly VowId[] = [];
let pacts: readonly PactId[] = [];
let traits: ReadonlySet<Trait> = new Set();
let depth: Partial<RunRates> = {};
const listeners = new Set<() => void>();

export const vowById = (id: VowId): VowDef | undefined => VOWS.find((vow) => vow.id === id);
export const pactById = (id: PactId): PactDef | undefined => PACTS.find((pact) => pact.id === id);

const held = (): (VowDef | PactDef)[] => [
  ...VOWS.filter((vow) => vows.includes(vow.id)),
  ...PACTS.filter((pact) => pacts.includes(pact.id)),
];

function changed(): void {
  traits = new Set(held().flatMap((bond) => bond.trait ?? []));
  for (const listener of listeners) {
    listener();
  }
}

export const swornVows = (): readonly VowId[] => vows;
export const heldPacts = (): readonly PactId[] => pacts;
export const hasTrait = (trait: Trait): boolean => traits.has(trait);

export function swearVows(ids: readonly VowId[]): void {
  vows = [...ids];
  changed();
}

export function takePact(id: PactId): void {
  pacts = [...pacts, id];
  changed();
}

export function setDepthRates(rates: Partial<RunRates>): void {
  depth = rates;
  changed();
}

export function clearBonds(): void {
  vows = [];
  pacts = [];
  depth = {};
  changed();
}

export const paidFor = (ids: readonly VowId[]): number =>
  VOWS.reduce((sum, vow) => sum + (ids.includes(vow.id) ? vow.pay : 0), 0);

export function bondRates(rates: RunRates): RunRates {
  const all = held().reduce((sum, bond) => withRates(sum, bond.rates), withRates(rates, depth));
  const pay = 1 + paidFor(vows) * all.vowPay;
  return { ...all, gold: all.gold * pay, mastery: all.mastery * pay };
}

export function onBondsChange(listener: () => void): void {
  listeners.add(listener);
}
