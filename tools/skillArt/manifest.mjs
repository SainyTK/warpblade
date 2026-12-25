import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("../..", import.meta.url));
const out = fileURLToPath(new URL("./manifest.json", import.meta.url));
const spritesOut = fileURLToPath(new URL("./sprites.json", import.meta.url));
const memory = new Map();
globalThis.location = new URL("http://localhost/");
globalThis.localStorage = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => memory.set(key, String(value)),
  removeItem: (key) => memory.delete(key),
};
globalThis.matchMedia = () => ({ matches: false, addEventListener: () => {} });
const server = await createServer({
  root,
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});
const { ARMORY_ITEMS } = await server.ssrLoadModule("/src/constants/armory.ts");
const { COIN_TURNS, MOTE_PIXELS, SHARD_PIXELS, XP_ORB_PIXELS } = await server.ssrLoadModule("/src/constants/pickupPixels.ts");
const { CHEST_PIXELS } = await server.ssrLoadModule("/src/constants/chestPixels.ts");
await server.close();

const icons = [];
for (const item of ARMORY_ITEMS) {
  icons.push({ id: item.id, set: "armory", element: "none", name: item.name, text: item.levelText });
}
const size = (rows) => ({ w: rows[0].length, h: rows.length });
const sprites = {
  coin: size(COIN_TURNS[0]),
  coin_turn: size(COIN_TURNS[1]),
  coin_edge: size(COIN_TURNS[2]),
  xp_orb: size(XP_ORB_PIXELS),
  mote: size(MOTE_PIXELS),
  shard_heart: size(SHARD_PIXELS.heart),
  shard_mana: size(SHARD_PIXELS.mana),
  chest: size(CHEST_PIXELS),
};
writeFileSync(spritesOut, `${JSON.stringify(sprites, null, 2)}\n`);
writeFileSync(out, `${JSON.stringify(icons, null, 2)}\n`);
console.log(`${icons.length} icons in ${out}`);
