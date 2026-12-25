import { own, refuseCore, tech } from "../../../combat";

const ANCHORS = 3;
const RETURN_EVERY = 2.6;

export interface AnchorState {
  anchors: number;
  anchorIn: number;
}

export const freshAnchors = (): AnchorState => ({ anchors: ANCHORS, anchorIn: RETURN_EVERY });

export const anchorCap = (): number => ANCHORS + (tech("k_anchor") > 0 ? 1 : 0);

export function giveAnchor(share = 1): void {
  const state = own<AnchorState>();
  state.anchors = Math.min(anchorCap(), state.anchors + share);
}

export function spendAnchor(): boolean {
  const state = own<AnchorState>();
  if (state.anchors < 1) {
    refuseCore();
    return false;
  }
  state.anchors--;
  return true;
}

export function tickAnchors(dt: number): void {
  const state = own<AnchorState>();
  if (state.anchors >= anchorCap()) {
    return;
  }
  state.anchorIn -= dt * (tech("k_anchor") > 1 ? 2 : 1);
  if (state.anchorIn <= 0) {
    state.anchorIn = RETURN_EVERY;
    giveAnchor();
  }
}
