import { PRISM_DEFENSE } from "../../constants/prism";
import { isPrism } from "./job";

type Defense = { readonly [K in keyof typeof PRISM_DEFENSE]: number };

const WARP_KNIGHT_DEFENSE: Defense = { taken: 1, chip: 1, cost: 1 };

export const jobDefense = (): Defense => (isPrism() ? PRISM_DEFENSE : WARP_KNIGHT_DEFENSE);
