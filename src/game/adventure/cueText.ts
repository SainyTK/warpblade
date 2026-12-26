import { showBanner } from "../banners";

const SECONDS = 1.2;

export const cueText = (text: string): void => showBanner(text, SECONDS, "note");
