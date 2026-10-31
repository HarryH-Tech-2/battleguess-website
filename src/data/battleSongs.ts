/**
 * Short educational songs on BrainBeats (brainbeats.io) that cover the war
 * or era a battle belongs to. Shown as a "Listen" link in the battle page's
 * further-reading list.
 *
 * Only map a battle to a song whose subject genuinely contains it: the song
 * is about the wider war or civilisation, so the link text says so rather
 * than implying the song is about the battle itself.
 */
export interface BattleSong {
  title: string;
  topic: string;
  url: string;
  battleIds: number[];
}

const BASE = 'https://brainbeats.io/songs';

export const battleSongs: BattleSong[] = [
  {
    title: 'Gift of the Nile',
    topic: 'ancient Egypt',
    url: `${BASE}/ancient-egypt-gift-of-the-nile/`,
    // Pharaonic Egypt's own wars (not Persian or Ptolemaic-era battles)
    battleIds: [31, 226, 32, 34, 48, 49, 50],
  },
  {
    title: 'Olive Crowns',
    topic: 'ancient Greece',
    url: `${BASE}/ancient-greece/`,
    battleIds: [2, 10, 27, 56, 57, 58, 67],
  },
  {
    title: 'All Roads Lead to Rome',
    topic: 'the rise and fall of ancient Rome',
    url: `${BASE}/ancient-rome-rise-and-fall/`,
    battleIds: [14, 18, 20, 28, 44, 229, 59, 60, 61, 62, 63, 64, 65, 66, 68, 69, 70, 71, 72, 73],
  },
  {
    title: 'Raid and Trade',
    topic: 'the Vikings',
    url: `${BASE}/the-vikings/`,
    battleIds: [89, 93],
  },
  {
    title: 'Without Representation',
    topic: 'the American Revolution',
    url: `${BASE}/american-revolution/`,
    battleIds: [16, 22, 29, 170, 171, 172],
  },
  {
    title: '1789',
    topic: 'the French Revolution',
    url: `${BASE}/french-revolution-1789/`,
    // French Revolutionary Wars
    battleIds: [150, 151, 161],
  },
  {
    title: 'Light the Fuse',
    topic: 'the causes of World War One',
    url: `${BASE}/causes-of-world-war-one/`,
    battleIds: [9, 15, 184, 185, 186, 187, 188],
  },
  {
    title: 'Six Long Years',
    topic: 'World War II',
    url: `${BASE}/world-war-two/`,
    battleIds: [5, 6, 11, 13, 24, 25, 189, 190, 191, 192, 193, 194, 195, 196, 197, 198, 199, 200],
  },
  {
    title: 'Never Went Hot',
    topic: 'the Cold War',
    url: `${BASE}/the-cold-war/`,
    // Korea and Vietnam, the Cold War's hot proxy wars
    battleIds: [179, 180, 181, 182, 183],
  },
];

const byBattleId = new Map<number, BattleSong>();
for (const song of battleSongs) {
  for (const id of song.battleIds) byBattleId.set(id, song);
}

export function getBattleSong(battleId: number): BattleSong | undefined {
  return byBattleId.get(battleId);
}
