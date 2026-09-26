import type { Guide } from './types';

export const beginnersGuide: Guide = {
  slug: 'beginners-guide-to-military-history',
  title: 'A Beginner\'s Guide to Military History',
  description:
    'New to military history? Where to start, the four big eras, the five concepts that explain most battles, how to read a battle map, and a study routine.',
  datePublished: '2025-11-27',
  dateModified: '2026-09-26',
  readTime: '9 min read',
  tags: ['beginner', 'guide', 'learning', 'military history'],
  image: '/guides/beginners-guide.webp',
  imageAlt: 'Open history book with battlefield illustrations from several eras of warfare',
  keySummary: [
    'Start with one era or war that already interests you, go deep, then branch out',
    'Four broad eras: ancient, medieval, early modern and modern, each with its own weapons and tactics',
    'Five concepts explain most battles: strategy, tactics, logistics, terrain and morale',
    'Active recall, maps and short regular sessions beat passive reading',
  ],
  lead:
    'The best way to start learning military history is to pick one era or conflict you already care about, read a single good overview of it, and learn five concepts that apply everywhere: strategy, tactics, logistics, terrain and morale. From there, branch out along the connections you find, test yourself often, and use maps. This guide gives you the framework, the reading list and a routine.',
  relatedBattleIds: [2, 42, 1, 4, 5],
  sections: [
    {
      heading: 'Where to start',
      content:
        'Military history spans five thousand years and every continent, which is why it feels overwhelming. The answer is to go deep before going broad. If films about gladiators or ancient empires hold your attention, start with Rome. If the Second World War fascinates you, begin with one campaign in Europe or the Pacific. A personal hook makes the learning stick, and you will branch out naturally once you have a foundation, because every war connects to the ones before and after it.',
    },
    {
      heading: 'The four eras at a glance',
      content: 'Military history is usually divided into broad periods, each with distinct weapons, tactics and politics.',
      bullets: [
        'Ancient, 3000 BCE to 500 CE: Egypt, Mesopotamia, Greece and Rome; chariots, phalanxes and legions. Start with [Marathon](battle:10) or [Gaugamela](battle:42)',
        'Medieval, 500 to 1500: feudal armies, castles, the Crusades, the Mongols and the rise of the Ottomans. Start with [Hastings](battle:4) or [Agincourt](battle:7)',
        'Early modern, 1500 to 1800: gunpowder, professional armies, colonial expansion and the wars of Louis XIV and Frederick the Great. Start with [Lepanto](battle:17) or [Blenheim](battle:147)',
        'Modern, 1800 to today: Napoleon, industrial war, the World Wars and everything since. Start with [Waterloo](battle:1) or [Stalingrad](battle:5)',
      ],
    },
    {
      heading: 'Five concepts that explain most battles',
      content:
        'A few core ideas make almost any battle easier to follow. Strategy is the plan for winning the war; tactics are the moves made in an individual battle. Logistics, the movement of food, ammunition and reinforcements, decides more long wars than any charge or last stand, even though it gets far less attention. Terrain explains why commanders chose the ground they did. Morale, the willingness of soldiers to keep fighting, is usually the difference between a defeat and a rout.\n\nTwo further ideas quietly shape almost everything you will read. Doctrine is the set of shared assumptions an army carries into combat, which is why two forces with similar weapons can behave so differently. Command intent is the principle that subordinates should understand the commander\'s goal well enough to adapt when the plan falls apart. Once you notice these threads, battles stop looking like collections of random decisions and start looking like the meeting of two organisations, each with its own habits and blind spots.',
      bullets: [
        'Strategy: the overall plan for winning a war or campaign',
        'Tactics: how troops are arranged and moved during a specific battle',
        'Logistics: supply, reinforcement and the ability to keep an army in the field',
        'Terrain: how geography shapes the fight, from mountain passes to river crossings',
        'Morale: the will to fight, which collapses faster than any physical strength',
      ],
    },
    {
      heading: 'Starting points by interest',
      content:
        'If you love stories of individual courage and small-unit action, start with [Thermopylae](battle:2) or the defence of Rorke\'s Drift. If grand strategy and empire-building appeal to you, follow Alexander\'s campaigns or Napoleon\'s conquest of Europe. If technology interests you, trace the thread from bronze weapons to gunpowder to armour, which runs through all of military history. And if you enjoy puzzles, identifying battles from visual clues in the game is a surprisingly effective way to learn the look of different eras.',
    },
    {
      heading: 'Books and resources for beginners',
      content: 'These are widely recommended entry points, and all of them are readable without any background.',
      bullets: [
        '[John Keegan, A History of Warfare](https://en.wikipedia.org/wiki/A_History_of_Warfare): a readable overview of the whole subject by the historian who changed how battles are written about',
        '[John Keegan, The Face of Battle](https://en.wikipedia.org/wiki/The_Face_of_Battle): Agincourt, Waterloo and the Somme from the soldier\'s point of view',
        '[Sun Tzu, The Art of War](https://en.wikipedia.org/wiki/The_Art_of_War): the classic on strategy, short enough to read in an afternoon',
        '[Khan Academy World History](https://www.khanacademy.org/humanities/world-history): free lessons that give the political context wars sit inside',
        '[HistoryExtra podcast](https://www.historyextra.com/period/podcast/): interviews with historians on battles, campaigns and commanders',
        'Crash Course World History on YouTube: fast, entertaining overviews of each period',
      ],
    },
    {
      heading: 'How to read a battle map',
      content:
        'Battle maps look intimidating but follow a small set of conventions. In most Western atlases friendly forces are blue and enemy forces red. Unit symbols show the branch: crossed lines in a box for infantry, a single diagonal for cavalry, a filled circle for artillery. Solid arrows show actual movement, dashed arrows show planned or attempted moves, and hatched shapes mark fortifications. Once these click, you can follow a campaign across dozens of pages without getting lost.\n\nTake a single well-drawn map and trace the events in order, pausing to check the terrain. Ask three questions every time: where is the high ground, where do the supply lines run, and where can the losing side retreat to? Those three questions explain most tactical decisions in any era, from [Cannae](battle:14) to the Western Front.',
      bullets: [
        'Blue is friendly and red is enemy in most Western atlases',
        'Unit symbols show branch and size; NATO symbols are the modern standard',
        'Solid arrows show actual movements; dashed arrows show intended ones',
        'Contour lines and rivers usually explain why a commander chose a position',
      ],
    },
    {
      heading: 'A simple study routine',
      content:
        'Military history rewards small, regular effort far more than occasional marathon sessions. A routine that works for most beginners is to pick one battle or campaign a week, read a short overview, then spend ten or fifteen minutes a day on related material: a map, a primary-source passage, a podcast episode or a round in the game. By the end of the month you will know four engagements properly rather than having skimmed twenty.\n\nSelf-testing multiplies what you keep. After reading about a battle, summarise it from memory in three sentences: who fought, what each side wanted, and why the result mattered. A notebook of these summaries, paper or digital, becomes a personal reference. Over a year this produces a surprisingly thorough map of the subject.',
    },
    {
      heading: 'Using the game to learn',
      content:
        'The [Daily Challenge](/modes/daily) gives you five battles a day, which is exactly the right dose for a beginner. Every battle you miss has an [encyclopedia page](/battles) with the date, location, who fought, the result and a link to further reading, so a wrong guess turns into a two-minute lesson. Start on easy difficulty in [Classic mode](/modes/classic) to learn the look of each era, then raise the difficulty as the names start to stick.',
    },
  ],
  faqs: [
    {
      question: 'What is the best way to start learning military history?',
      answer:
        'Pick a single era or conflict that already interests you and go deep before going broad. A personal hook makes the learning stick, and you will branch out to related topics naturally.',
    },
    {
      question: 'What are the major eras of military history?',
      answer:
        'Four broad periods: ancient (3000 BCE to 500 CE), medieval (500 to 1500), early modern (1500 to 1800) and modern (1800 to the present), each with its own weapons, tactics and politics.',
    },
    {
      question: 'What is the difference between military strategy and tactics?',
      answer:
        'Strategy is the big-picture plan for winning a war or campaign. Tactics are the specific moves used to arrange and manoeuvre troops during an individual battle.',
    },
    {
      question: 'Do I need to know a lot of geography first?',
      answer:
        'A basic mental map helps, but you can build it as you go. Whenever a new region appears in your reading, spend a minute finding it on a modern map and noting the nearby rivers, mountains and coasts.',
    },
    {
      question: 'Is it worth reading primary sources as a beginner?',
      answer:
        'Yes, in small doses. A short passage from Thucydides, Caesar or a Second World War memoir teaches you more about how people understood their own wars than any summary. Read it alongside a modern commentary for context.',
    },
    {
      question: 'How do I avoid getting overwhelmed by dates?',
      answer:
        'Focus on sequence and cause rather than exact years. Knowing that Hastings came before the Crusades, or Waterloo after the French Revolution, matters more than memorising dates, which stick on their own once the framework is in place.',
    },
  ],
  sources: [
    { title: 'John Keegan, A History of Warfare (1993)', url: 'https://en.wikipedia.org/wiki/A_History_of_Warfare' },
    { title: 'John Keegan, The Face of Battle (1976)', url: 'https://en.wikipedia.org/wiki/The_Face_of_Battle' },
    { title: 'Sun Tzu, The Art of War', url: 'https://en.wikipedia.org/wiki/The_Art_of_War' },
    { title: 'Khan Academy: World History', url: 'https://www.khanacademy.org/humanities/world-history' },
    { title: 'HistoryExtra podcast (BBC History Magazine)', url: 'https://www.historyextra.com/period/podcast/' },
    { title: 'NATO joint military symbology', url: 'https://en.wikipedia.org/wiki/NATO_Joint_Military_Symbology', note: 'the map symbols used in most modern atlases' },
  ],
};
