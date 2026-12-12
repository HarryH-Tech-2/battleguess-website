// Load the same typed data as the game. Reading TS source with a regexp
// previously turned Unicode escapes in names into literal URL fragments.
import { readdirSync } from 'node:fs';
const dir = new URL('../src/data/battles/', import.meta.url);
export const canonicalBattles = new Map();
for (const file of readdirSync(dir).filter(f => /^[a-zA-Z]+\.ts$/.test(f) && f !== 'index.ts')) {
  const data = await import(new URL(file, dir));
  for (const battle of Object.values(data).flat()) {
    const key = battle.name.toLowerCase();
    if (!canonicalBattles.has(key) || canonicalBattles.get(key).id > battle.id) {
      canonicalBattles.set(key, battle);
    }
  }
}
