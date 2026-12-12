export interface Quiz {
  slug: string;
  title: string;
  intro: string;
  ids: number[];
  year?: boolean;
  level: 'Starter' | 'Intermediate' | 'Advanced';
  guide: string;
  discussion: string;
}

export const quizzes: Quiz[] = [
  {
    slug: 'history-quiz', title: 'Free history quiz', level: 'Starter',
    intro: 'Travel from ancient Greece to the Normandy beaches in five pictures. Look for coastlines, clothing and landmarks to place each scene in its century.',
    ids: [2, 4, 1, 3, 6], guide: 'beginners-guide-to-military-history',
    discussion: 'Which detail in the artwork helped you place a scene in the right century? Check it against the historical account.',
  },
  {
    slug: 'military-history-quiz', title: 'Military history quiz', level: 'Intermediate',
    intro: 'Match five commanders to their battles, from Alexander in Persia to Napoleon in Europe. Each answer reveals the commanders and the outcome.',
    ids: [42, 14, 59, 12, 1], guide: 'greatest-military-commanders-of-all-time',
    discussion: 'Choose two commanders. Did winning the battle change the course of the wider conflict in both cases?',
  },
  {
    slug: 'ww2-quiz', title: 'World War II quiz', level: 'Intermediate',
    intro: 'Recognise five turning points of the Second World War. Follow the conflict from the skies over Britain to the Pacific, North Africa and Europe.',
    ids: [197, 11, 189, 5, 6], guide: 'world-war-ii-turning-points',
    discussion: 'Which of these events would you call a turning point? Support your choice with one consequence.',
  },
  {
    slug: 'roman-history-quiz', title: 'Roman history quiz', level: 'Advanced',
    intro: 'Trace Rome from the Punic Wars to the early empire. Compare scenes from Italy, North Africa, Gaul and the Mediterranean to identify five battles.',
    ids: [14, 18, 28, 44, 20], guide: 'ancient-rome-vs-ancient-greece-military-comparison',
    discussion: 'Which battles involved rivals within the Roman world, and which involved other states?',
  },
  {
    slug: 'medieval-battles', title: 'Medieval battles quiz', level: 'Intermediate',
    intro: 'From the Norman Conquest to Joan of Arc, identify five turning points in medieval Europe. Castles, banners and landscapes offer clues.',
    ids: [4, 74, 21, 7, 91], guide: 'women-in-military-history',
    discussion: 'How did the outcome of the siege at Orléans affect the story of Joan of Arc?',
  },
  {
    slug: 'american-civil-war', title: 'American Civil War quiz', level: 'Advanced',
    intro: 'Can you tell Gettysburg from Antietam? Identify five Civil War scenes from the opening of the conflict to the Union victories of July 1863.',
    ids: [167, 164, 163, 3, 165], guide: 'beginners-guide-to-military-history',
    discussion: 'Compare the consequences of Gettysburg and Vicksburg. Why did events so far apart matter in the same week?',
  },
  {
    slug: 'napoleonic-wars', title: 'Napoleonic Wars quiz', level: 'Intermediate',
    intro: 'Identify five battles from the age of Napoleon. Follow a decade of war from Trafalgar and Austerlitz in 1805 to Waterloo in 1815.',
    ids: [8, 12, 26, 145, 1], guide: 'greatest-military-commanders-of-all-time',
    discussion: 'How could Britain and France both claim important victories in 1805?',
  },
  {
    slug: 'famous-battles', title: 'Famous battles quiz', level: 'Intermediate',
    intro: 'Can you recognise all ten battles from our guide to decisive moments in history? Each illustration shows one encounter that changed what happened next.',
    ids: [10, 42, 18, 19, 4, 75, 16, 1, 11, 5], guide: '10-most-decisive-battles-in-history',
    discussion: 'Pick a battle from the list. What changed immediately and what took years to become clear?',
  },
  {
    slug: 'guess-the-year', title: 'Guess the year of the battle', year: true, level: 'Starter',
    intro: 'Match the year to each named battle. Start with Marathon in ancient Greece and work your way towards the twentieth century in five illustrated rounds.',
    ids: [10, 4, 7, 1, 9], guide: 'history-of-cavalry-from-chariots-to-tanks',
    discussion: 'Make a timeline of the five events. Which two were closest together?',
  },
  {
    slug: 'naval-battles', title: 'Naval battles quiz', level: 'Intermediate',
    intro: 'Recognise five battles at sea, from Greek waters to the Pacific. Compare the silhouettes of ancient ships, sailing fleets and twentieth-century vessels.',
    ids: [27, 44, 8, 186, 11], guide: 'top-10-naval-battles-that-ruled-the-waves',
    discussion: 'Choose two battles from different centuries. How did their outcomes affect trade or travel?',
  },
];

export function quizForGuide(slug: string, ids: number[], title: string): Quiz {
  const themed = quizzes.find(q => q.guide === slug && q.ids.every(id => ids.includes(id)));
  if (themed) return themed;
  return {
    slug, title: 'Can you recognise these battles?', ids: ids.slice(0, 5),
    intro: 'Identify the scenes from “' + title + '” and check each answer as you go.',
    guide: slug, level: 'Intermediate', discussion: '',
  };
}
