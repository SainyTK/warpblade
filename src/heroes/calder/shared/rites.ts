import { tech } from "../../../combat";
import { loadRounds, roundCap } from "./rounds";

const FEW = 2;

export function riteRounds(): boolean {
  const rank = tech("ca_rites");
  if (rank === 0) {
    return false;
  }
  loadRounds(rank > 1 ? roundCap() : FEW);
  return true;
}
