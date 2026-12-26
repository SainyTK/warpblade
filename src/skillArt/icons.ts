import { loadBitmap } from "../services/images";
import atlasUrl from "./assets/atlas.webp?url";
import sharedJson from "./assets/shared.json";
import sharedUrl from "./assets/shared.webp?url";
import sheetJson from "./assets/sheet.json";
import type { SkillArtSheet } from "./types";

const SHEETS: readonly { url: string; sheet: SkillArtSheet }[] = [
  { url: atlasUrl, sheet: sheetJson },
  { url: sharedUrl, sheet: sharedJson },
];
const urls = new Map<string, string>();

async function loadSheet({ url, sheet }: (typeof SHEETS)[number]): Promise<void> {
  const image = await loadBitmap(url);
  const canvas = document.createElement("canvas");
  canvas.width = sheet.size;
  canvas.height = sheet.size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  sheet.icons.forEach((id, i) => {
    const x = (i % sheet.columns) * sheet.size;
    const y = Math.floor(i / sheet.columns) * sheet.size;
    ctx.clearRect(0, 0, sheet.size, sheet.size);
    ctx.drawImage(image, x, y, sheet.size, sheet.size, 0, 0, sheet.size, sheet.size);
    urls.set(id, canvas.toDataURL());
  });
}

export async function loadIcons(): Promise<void> {
  for (const found of await Promise.allSettled(SHEETS.map(loadSheet))) {
    if (found.status === "rejected") {
      console.warn("Some icons could not be loaded", found.reason);
    }
  }
}

export const skillArtUrl = (id: string): string | undefined => urls.get(id);
