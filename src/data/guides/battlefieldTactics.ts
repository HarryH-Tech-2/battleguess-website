import type { Guide } from './types';

export const battlefieldTactics: Guide = {
  slug: 'battlefield-tactics-explained-for-beginners',
  title: 'Battlefield Tactics Explained for Beginners',
  description:
    'Flanking, double envelopment, hammer and anvil, defence in depth, deception and the oblique order, explained with the battles where each one worked.',
  datePublished: '2026-04-06',
  dateModified: '2026-09-26',
  readTime: '9 min read',
  tags: ['tactics', 'strategy', 'beginner', 'military concepts'],
  image: '/guides/battlefield-tactics.webp',
  imageAlt: 'Tactical battle map showing flanking arrows and troop formations from above',
  keySummary: [
    'Flanking and double envelopment attack the sides of a formation, where it is weakest',
    'Hammer and anvil pins the enemy with one force while a mobile force strikes from elsewhere',
    'Defence in depth and good terrain let a smaller army fight a larger one on equal terms',
    'Surprise and deception have decided as many battles as numbers or weapons',
  ],
  lead:
    'Battlefield tactics are the methods commanders use to arrange and move troops during a fight. Almost all of them come down to a few ideas: hit the enemy where he is weak, usually the flank or rear; hold him in place with one force while another delivers the blow; use terrain to cancel his numbers; and attack when and where he does not expect it. This guide explains each, with the battle that shows it best.',
  relatedBattleIds: [14, 42, 2, 170, 134, 146, 78, 20],
  sections: [
    {
      heading: 'Why tactics matter',
      content:
        'A battle is a contest between two forces trying to impose their will on each other. Numbers matter, but how those numbers are used often matters more, and history is full of smaller forces beating larger ones through better tactics. It helps to keep three levels apart. Strategy is the plan for winning the war. Operations is how campaigns and battles are linked together in a theatre. Tactics is how an individual engagement is fought. This guide is about the last of these.',
    },
    {
      heading: 'Flanking and envelopment',
      content:
        'A [flanking attack](https://en.wikipedia.org/wiki/Flanking_maneuver) hits the side of an enemy formation, where it is weakest. A double envelopment attacks both flanks at once and surrounds the enemy. The most famous example is Hannibal\'s victory at [Cannae](battle:14) in 216 BCE, where he deliberately let his centre bend backwards to draw the Romans in, then closed his African infantry and cavalry around them. Around 50,000 Romans died in an afternoon.\n\nFlanking works because formations are almost always strongest facing forward: shields, bayonets, main guns and trained attention all point the same way. Hit the side and soldiers must turn individually while under attack, which is the moment cohesion breaks. The principle scales from a hoplite phalanx to an armoured division. Schlieffen planned a vast flanking wheel through Belgium in 1914, and the German breakthrough at Sedan in 1940 was a Cannae at the level of a whole front. The weapons changed; the geometry did not.',
    },
    {
      heading: 'Hammer and anvil',
      content:
        'Hammer and anvil uses a strong holding force, the anvil, to pin the enemy in place while a mobile force, the hammer, strikes from another direction. Alexander the Great was its master. At [Gaugamela](battle:42) his phalanx held the Persian front while he led the Companion cavalry into the gap that opened beside Darius\'s centre. The same principle runs through modern combined-arms warfare, where infantry fixes the enemy and armour or aircraft deliver the decisive blow.',
    },
    {
      heading: 'The oblique order',
      content:
        'An oblique attack concentrates overwhelming force against one end of the enemy line while holding back, or refusing, the other. Epaminondas used it against Sparta at [Leuctra](battle:57) in 371 BCE, and Frederick the Great perfected it at [Leuthen](battle:146) in 1757, where his Prussians marched behind a line of hills, fell on the Austrian left and rolled up an army twice their size. The idea is to break the decisive point before the rest of the enemy line can react.',
    },
    {
      heading: 'Defence in depth and terrain',
      content:
        'Not every winning tactic is an attack. [Defence in depth](https://en.wikipedia.org/wiki/Defence_in_depth) means building several defensive lines that the enemy must fight through one after another, losing strength at each. Terrain multiplies a small force: a mountain pass, a river crossing or a narrow strait forces a larger army onto a front where its numbers cannot be brought to bear. [Thermopylae](battle:2) is the classic example on land and [Salamis](battle:27) at sea. The same logic held at [Agincourt](battle:7), where mud and a narrowing field turned French numbers into a liability.',
    },
    {
      heading: 'Deception and surprise',
      content:
        'Deception is as old as war. Sun Tzu devoted much of The Art of War to it, and surprise attacks have changed the course of whole conflicts.',
      bullets: [
        '[Teutoburg Forest](battle:20), 9 CE: Arminius led three Roman legions into an ambush along a forest track and destroyed them',
        '[Lake Trasimene](battle:60), 217 BCE: Hannibal hid his army in the hills above a fogbound lakeshore and caught a Roman army on the march',
        '[Trenton](battle:170), 1776: Washington crossed the Delaware on Christmas night and surprised the Hessian garrison at dawn',
        '[Okehazama](battle:134), 1560: Oda Nobunaga struck the Imagawa camp during a thunderstorm and killed a commander with ten times his strength',
        '[The Tet Offensive](battle:181), 1968: attacks across South Vietnam during a holiday truce were a military failure but a political turning point',
        'D-Day, 1944: Operation Bodyguard convinced the German high command that the main landing would come at Calais, not Normandy',
      ],
    },
    {
      heading: 'Common tactical mistakes',
      content:
        'Why armies lose is as instructive as why they win, and history\'s great defeats share a short list of errors.',
      bullets: [
        'Overextension: advancing too far from supply, as Napoleon did in Russia in 1812',
        'Underestimating the enemy: assuming victory is certain, as the Persians did at [Marathon](battle:10)',
        'Fighting on the wrong ground: as the Crusaders did at [Hattin](battle:78), lured into a waterless plateau in July',
        'Ignoring intelligence: dismissing warnings of enemy intent, as at Pearl Harbor in 1941',
        'Frontal assaults on strong positions: as at Fredericksburg in 1862, where Union attacks against a stone wall cost 12,000 casualties',
      ],
    },
    {
      heading: 'Tactics that shaped modern warfare',
      content:
        'Classical tactics evolved into modern doctrine once industrial firepower changed the rules. Several twentieth-century approaches now sit alongside the older ideas in any tactical toolkit.',
      bullets: [
        'Infiltration tactics: developed by German stormtroopers in 1918, bypassing strongpoints to strike command posts and supply',
        'Combined arms: infantry, armour, artillery and aircraft integrated so that each covers the others\' weaknesses',
        'Manoeuvre warfare: defeating an enemy by breaking his ability to respond rather than destroying him piece by piece',
        'Counter-insurgency: securing populations rather than terrain, refined from Malaya in the 1950s onwards',
        'Multi-domain operations: coordinating land, sea, air, space and cyber effects through information superiority',
      ],
    },
    {
      heading: 'How to read a battle like a historian',
      content:
        'The same battle can look completely different depending on how you read it. Historians usually work through the same checklist: what did each side want, what did each side know about the other, what were the terrain and weather, what forces did each have, and where were the decision points at which the result could have gone the other way. Try it on a battle you already know, such as Gettysburg, Waterloo or Midway, and the textbook story usually turns out to be much thinner than the full picture.',
    },
    {
      heading: 'Spotting tactics in the game',
      content:
        'Many battles in the game are drawn at the moment their defining tactic was executed. Forces closing around a trapped army suggest Cannae or Stalingrad. A cavalry charge into an exposed flank suggests Gaugamela or Austerlitz. A defensive line in a narrow pass suggests Thermopylae. Reading the tactical situation in the picture narrows the options before you look at armour and weapons. Practise in [Classic mode](/modes/classic) or start with the [Ambush and Surprise collection](/collections/ambush-and-surprise).',
    },
  ],
  faqs: [
    {
      question: 'What is a flanking manoeuvre in battle?',
      answer:
        'A flanking manoeuvre attacks the side of an enemy formation, where it is weakest. A double envelopment attacks both flanks at once, as Hannibal did at Cannae in 216 BCE.',
    },
    {
      question: 'What is the hammer and anvil tactic?',
      answer:
        'A strong holding force, the anvil, pins the enemy in place while a mobile force, the hammer, strikes from another direction. Alexander the Great used his phalanx as the anvil and his cavalry as the hammer.',
    },
    {
      question: 'What is the difference between strategy, operations and tactics?',
      answer:
        'Strategy is the overall plan to win a war. Operations links battles and movements within a theatre. Tactics is how a single engagement is fought. A commander can win every battle and still lose the war if the strategy is wrong.',
    },
    {
      question: 'What is an oblique order?',
      answer:
        'An oblique attack concentrates overwhelming force against one flank of the enemy line while refusing the other. Frederick the Great\'s victory at Leuthen in 1757 is the textbook example.',
    },
    {
      question: 'What are the most common tactical mistakes in military history?',
      answer:
        'Overextending supply lines, underestimating the enemy, fighting on unfavourable ground, ignoring intelligence, and attacking strong positions head-on.',
    },
    {
      question: 'Do some tactics only work in certain eras?',
      answer:
        'Yes. Longbow volleys stopped French cavalry at Agincourt but would be useless against armour. Pike squares beat knights but collapsed under artillery. Tactics always follow technology; when weapons change, the playbook changes.',
    },
  ],
  sources: [
    { title: 'Sun Tzu, The Art of War', url: 'https://en.wikipedia.org/wiki/The_Art_of_War', note: 'the oldest surviving treatise on deception and manoeuvre' },
    { title: 'Flanking manoeuvre', url: 'https://en.wikipedia.org/wiki/Flanking_maneuver' },
    { title: 'Defence in depth', url: 'https://en.wikipedia.org/wiki/Defence_in_depth' },
    { title: 'Battle of Cannae', url: 'https://en.wikipedia.org/wiki/Battle_of_Cannae', note: 'the double envelopment every staff college still teaches' },
    { title: 'Battle of Leuthen', url: 'https://en.wikipedia.org/wiki/Battle_of_Leuthen', note: 'the oblique order at its most complete' },
    { title: 'Carl von Clausewitz, On War', url: 'https://en.wikipedia.org/wiki/On_War', note: 'for the relationship between tactics, strategy and politics' },
  ],
};
