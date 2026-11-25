import type { Battle } from '../types';
import { allBattles } from './battles';

export interface BattleCollection {
  slug: string;
  title: string;
  /** One or two sentences used on cards and as the meta description base. */
  description: string;
  /** A short curatorial essay (100-150 words) shown on the collection page. */
  intro: string;
  icon: string;
  battleIds: number[];
  tags: string[];
  /** Search-result title when it should differ from the heading. */
  seoTitle?: string;
  /**
   * How battleIds are ordered. 'ranked' lists are numbered and marked up as a
   * descending ItemList; 'chronological' lists are war or campaign hubs read
   * in date order. Unset means an unordered themed set.
   */
  ordering?: 'ranked' | 'chronological';
  /** One-line note shown on a battle's card, such as its casualty figure. */
  notes?: Record<number, string>;
}

export const battleCollections: BattleCollection[] = [
  {
    slug: 'naval-battles',
    title: 'Naval Battles',
    description:
      'From ancient triremes to modern battleships, these engagements were decided on the open water. Explore the sea battles that shaped maritime history and determined the fate of empires.',
    intro:
      'Sea power decided who could trade, who could invade and who could feed a besieged city, so naval battles often mattered more than the land campaigns around them. This collection runs from the oared galleys of Salamis and Actium, where ramming and boarding settled everything, through the gun-armed sailing ships of the Armada, the Nile and Trafalgar, to the steel fleets of Tsushima and Jutland and the carrier duels of Midway, the Coral Sea and Leyte Gulf. Look for three recurring themes: weather and tides, the value of a single admiral\'s judgement, and how quickly a new technology such as the broadside or the aircraft carrier made an older fleet obsolete.',
    icon: '\u{26F5}',
    battleIds: [34, 44, 27, 94, 17, 101, 118, 123, 124, 125, 129, 132, 8, 30, 150, 153, 159, 161, 178, 186, 193, 196, 215, 216, 221],
    tags: ['naval', 'maritime', 'fleet', 'ships'],
  },
  {
    slug: 'siege-warfare',
    title: 'Siege Warfare',
    description:
      'Walls breached, cities starved, and fortresses toppled. These famous sieges tested the endurance of both defender and attacker, often lasting months or even years.',
    intro:
      'A siege is a battle against walls, hunger and time as much as against soldiers. The engagements here span more than three thousand years, from Lachish and Jerusalem in the ancient Near East, through Caesar\'s double ring of earthworks at Alesia and the fall of Constantinople to Ottoman cannon, to the trench sieges of Vicksburg and the modern city fighting of Leningrad, Stalingrad and Tobruk. Together they show how the balance swung between attacker and defender as fortification, artillery and supply changed, and why so many sieges ended not with a storm but with starvation, disease or negotiation.',
    icon: '\u{1F3F0}',
    battleIds: [36, 37, 38, 41, 45, 28, 65, 73, 75, 82, 91, 97, 100, 107, 112, 121, 138, 160, 165, 174, 176, 180, 194, 195, 198, 200, 202, 204],
    tags: ['siege', 'fortification', 'castle', 'defense'],
  },
  {
    slug: 'battles-that-changed-history',
    title: 'Battles That Changed History',
    description:
      'These pivotal engagements altered the course of civilization. Each one toppled empires, redrawn borders, or redirected the flow of culture and technology for centuries to come.',
    intro:
      'Most battles decide a campaign; a few decide the direction of whole civilizations. This collection gathers the engagements historians most often name as turning points: Marathon and Salamis, which kept Greek city-states independent of Persia; Gaugamela, which handed Alexander an empire; Hastings, which reshaped England\'s language and law; and Stalingrad, Midway and D-Day, which turned the Second World War. Each entry explains what was at stake, why the result was not inevitable, and what changed afterwards. It is a good place to start if you are new to military history, because these are the battles other events are measured against.',
    icon: '\u{1F30D}',
    battleIds: [2, 27, 42, 75, 4, 14, 1, 8, 5, 6, 11, 13, 16, 3, 209, 197, 10, 19],
    tags: ['decisive', 'pivotal', 'turning point', 'world history'],
  },
  {
    slug: 'against-all-odds',
    title: 'Against All Odds',
    description:
      'Outnumbered, outgunned, and written off before the fight began. These battles were won by forces that had no business winning, proving that courage, terrain, and tactics can overcome raw numbers.',
    intro:
      'Every battle in this collection was won by the side that, on paper, should have lost. Some were saved by terrain, such as the narrow pass at Thermopylae and the muddy field at Agincourt. Some were won by discipline and training against sheer numbers, such as Leuthen and Cowpens. Others turned on one commander\'s nerve, such as Yi Sun-sin with thirteen ships at Myeongnyang. Read them together and a pattern appears: numbers matter less than the ability to choose where and when to fight, and an army that cannot bring its strength to bear is not really larger at all.',
    icon: '\u{1F4AA}',
    battleIds: [2, 10, 7, 29, 83, 86, 125, 134, 146, 149, 170, 171, 218, 84, 80, 98],
    tags: ['underdog', 'outnumbered', 'courage', 'unlikely victory'],
  },
  {
    slug: 'ambush-and-surprise',
    title: 'Ambush & Surprise Attacks',
    description:
      'The element of surprise has decided more battles than any weapon ever forged. These commanders struck when least expected, turning the tide before their enemies could react.',
    intro:
      'Surprise is the cheapest advantage in warfare and one of the hardest to arrange. The battles here were decided before the fighting properly began, by armies that were hidden, misread or simply not expected. Hannibal trapped a Roman army in the fog at Lake Trasimene; Arminius destroyed three legions in the Teutoburg Forest; Washington crossed the Delaware on Christmas night to fall on Trenton; and the Tet Offensive struck across South Vietnam during a holiday truce. Each entry looks at how the surprise was achieved and, just as importantly, why the victim failed to see it coming.',
    icon: '\u{26A1}',
    battleIds: [20, 60, 68, 70, 98, 127, 131, 134, 164, 170, 181, 201, 220, 224, 225, 12],
    tags: ['ambush', 'surprise', 'deception', 'tactics'],
  },
  {
    slug: 'last-stands',
    title: 'Famous Last Stands',
    seoTitle: 'The Greatest Last Stands in History: 15 Famous Battles',
    description:
      'Heroic defenses fought to the end, from Thermopylae and Masada to the Alamo and Chosin: who held, for how long, and what each stand achieved.',
    intro:
      'A last stand is a battle fought without the expectation of winning, and these are the ones that history refused to forget. The three hundred at Thermopylae, the defenders of Masada, the garrison of the Alamo and the Marines at Chosin Reservoir fought for time, for honour or because there was nowhere left to go. Some, such as Suiyang and Leningrad, bought months that changed the war around them; others achieved nothing beyond their own legend. The collection asks what each stand actually accomplished, and why these defeats are remembered more vividly than many victories.',
    icon: '\u{1F6E1}\u{FE0F}',
    battleIds: [2, 73, 29, 81, 89, 92, 108, 138, 174, 183, 191, 198, 214, 219, 25],
    tags: ['last stand', 'defense', 'heroic', 'sacrifice'],
  },
  {
    slug: 'empire-builders',
    title: 'Empire Builders',
    description:
      'The battles that built the greatest empires in history. From Alexander the Great to Napoleon, these conquests forged the political map of the world.',
    intro:
      'Empires are founded on battlefields, and this collection follows the victories that built the largest of them. Alexander\'s run from the Granicus to Gaugamela created a Macedonian empire stretching to India; Zama gave Rome the western Mediterranean and Alesia gave it Gaul; Yarmouk and Badr carried the early caliphate out of Arabia; Panipat founded the Mughal Empire; Plassey began British rule in India; and Austerlitz, Wagram and Leipzig mark the rise and fall of Napoleon\'s. Read in order, they show how a single decisive victory could open a continent, and how the same empires were later unmade in battles of their own.',
    icon: '\u{1F451}',
    battleIds: [42, 43, 58, 14, 18, 28, 59, 1, 12, 144, 145, 111, 95, 96, 102, 105, 148, 155, 202, 205, 207],
    tags: ['empire', 'conquest', 'expansion', 'conqueror'],
  },

  // ---- Ranked list ------------------------------------------------------
  {
    slug: 'bloodiest-battles-in-history',
    title: 'The Bloodiest Battles in History',
    seoTitle: 'The 15 Bloodiest Battles in History, Ranked',
    description:
      'The deadliest battles ever fought, ranked by estimated casualties, from Stalingrad and the Somme to Cannae, the bloodiest single day of the ancient world.',
    intro:
      'The bloodiest battle in history is usually given as Stalingrad, where estimates approach two million killed, wounded, captured or missing. The list below is ordered roughly by total casualties on both sides, and every figure is an estimate: modern battles are counted in different ways by different armies, and ancient numbers come from writers who rarely saw the field. Four things stand out. The twentieth century dominates because industrial armies could keep millions in the line for months. Sieges such as Leningrad killed more civilians than soldiers. Length matters as much as intensity, so Verdun and the Somme lasted most of a year. And a few older battles, Cannae above all, still rank on the death toll of a single day.',
    icon: '\u{1FA78}',
    ordering: 'ranked',
    battleIds: [5, 198, 9, 13, 192, 15, 185, 187, 191, 24, 145, 26, 14, 3, 81],
    notes: {
      5: 'Close to 2 million killed, wounded, captured or missing on both sides.',
      198: 'More than a million civilians died, most from starvation, over 872 days.',
      9: 'More than 1 million killed, wounded or missing across all armies.',
      13: 'Around a million casualties once the Soviet counter-offensives are included.',
      192: 'Hundreds of thousands killed and wounded, and several hundred thousand Germans captured.',
      15: 'Roughly 700,000 killed, wounded or missing over ten months.',
      185: 'About half a million casualties in the first weeks of the war.',
      187: 'Roughly half a million killed, wounded or missing, though estimates vary widely.',
      191: 'More than 200,000 dead, about half of them civilians.',
      24: 'About 89,000 American casualties and comparable German losses.',
      145: 'Roughly 120,000 to 150,000 casualties: the largest battle in Europe before 1914.',
      26: 'About 70,000 casualties in a single day.',
      14: '50,000 to 70,000 Romans killed in an afternoon, by ancient accounts.',
      3: 'About 51,000 casualties: the bloodiest battle of the American Civil War.',
      81: 'Traditionally 28,000 dead, the bloodiest battle on English soil; modern estimates are lower.',
    },
    tags: ['bloodiest', 'deadliest', 'casualties', 'ranked'],
  },

  // ---- War and campaign hubs (chronological) ----------------------------
  {
    slug: 'second-punic-war',
    title: 'Hannibal\'s War: Battles of the Second Punic War',
    seoTitle: 'Battles of the Second Punic War: Hannibal vs Rome',
    description:
      'Every major battle of Hannibal\'s war with Rome in order, from the Trebia and Cannae to Hannibal\'s final defeat by Scipio at Zama in 202 BCE.',
    intro:
      'The Second Punic War (218 to 201 BCE) was fought between Rome and Carthage, and is remembered for Hannibal\'s march over the Alps and three crushing victories in Italy. At the Trebia, Lake Trasimene and Cannae he destroyed Roman armies in successive years, and Cannae became the model of the double envelopment. Rome survived by refusing further pitched battles, taking Syracuse, and stopping Hannibal\'s brother Hasdrubal at the Metaurus before he could bring reinforcements. Scipio then carried the war to Africa and beat Hannibal at Zama, using the lessons of Cannae against their author. Read in order, the battles show how a war can be won by the side that loses its greatest battles.',
    icon: '\u{1F418}',
    ordering: 'chronological',
    battleIds: [68, 60, 14, 65, 69, 18],
    tags: ['Second Punic War', 'Hannibal', 'Rome', 'Carthage'],
  },
  {
    slug: 'hundred-years-war',
    title: 'Battles of the Hundred Years\' War',
    seoTitle: 'Hundred Years\' War Battles: Crécy to Orléans',
    description:
      'The key battles of the Hundred Years\' War between England and France, from the naval victory at Sluys to Agincourt and Joan of Arc at Orléans.',
    intro:
      'The Hundred Years\' War (1337 to 1453) was a series of wars between the kings of England and France over the French crown and English lands in France. The English won the famous battles: Sluys gave them the Channel, and at Crécy, Poitiers and Agincourt dismounted men-at-arms and massed longbowmen beat larger French armies, capturing a French king at Poitiers. France won the war. Joan of Arc\'s relief of Orléans in 1429 turned the tide, and French artillery and a reformed standing army then drove the English out of almost everything but Calais. The war helped end the age of the armoured knight and gave both nations a sharper sense of themselves.',
    icon: '\u{1F3F9}',
    ordering: 'chronological',
    battleIds: [94, 21, 76, 7, 91],
    tags: ['Hundred Years\' War', 'England', 'France', 'longbow'],
  },
  {
    slug: 'american-revolutionary-war',
    title: 'Battles of the American Revolutionary War',
    seoTitle: 'Major Battles of the American Revolutionary War',
    description:
      'The major battles of the American Revolution in order, from Bunker Hill and Trenton to Saratoga and the British surrender at Yorktown.',
    intro:
      'The American Revolutionary War (1775 to 1783) was fought between Britain and the thirteen colonies that became the United States. Bunker Hill showed that colonial militia could stand against British regulars, at a heavy price to the attackers. Washington\'s night crossing of the Delaware and victory at Trenton saved the cause after a year of defeats. Saratoga, where a whole British army surrendered, brought France into the war, which turned a rebellion into a global conflict. Monmouth proved that the reformed Continental Army could fight in the open, Cowpens showed what a well-handled double envelopment could do, and Yorktown, with a French fleet blocking the sea, ended the war in all but name.',
    icon: '\u{1F985}',
    ordering: 'chronological',
    battleIds: [29, 170, 16, 172, 171, 22],
    tags: ['American Revolution', 'Revolutionary War', 'Washington', 'independence'],
  },
  {
    slug: 'napoleonic-wars',
    title: 'Napoleon\'s Battles: From the Nile to Waterloo',
    seoTitle: 'Napoleon\'s Battles in Order: Austerlitz to Waterloo',
    description:
      'Napoleon\'s major battles in order, from the Nile and Marengo through Austerlitz and Borodino to defeat at Leipzig and Waterloo, plus Trafalgar at sea.',
    intro:
      'These are the battles of Napoleon\'s career, from the French Revolutionary Wars to the end of the Napoleonic Wars in 1815. The early run, Marengo, Austerlitz, Jena-Auerstedt and Friedland, shows his system at its peak: corps marching apart and fighting together, speed that caught enemies divided, and a decisive blow at the point of weakness. Trafalgar and the Nile show the limit of that system, because Britain\'s navy kept him off the sea. Wagram was won at a far higher cost, Borodino left the Russian army intact before the disaster of 1812, and Vitoria, Leipzig and Waterloo record coalitions that had learned to fight him. It is the clearest single career to follow in this encyclopedia.',
    icon: '\u{1F396}\u{FE0F}',
    ordering: 'chronological',
    battleIds: [150, 151, 8, 12, 143, 162, 144, 26, 152, 145, 1],
    tags: ['Napoleon', 'Napoleonic Wars', 'France', 'coalition'],
  },
  {
    slug: 'american-civil-war',
    title: 'Battles of the American Civil War',
    seoTitle: 'Major Battles of the American Civil War in Order',
    description:
      'The major battles of the American Civil War in order, from Fort Sumter and Bull Run through Antietam and Gettysburg to Vicksburg and Chattanooga.',
    intro:
      'The American Civil War (1861 to 1865) was fought between the United States and the eleven Confederate states that tried to leave it, chiefly over slavery. Fort Sumter opened the war, and the rout at Bull Run ended hopes that it would be short. Shiloh showed the scale of killing to come. Antietam, the bloodiest single day in American history, gave Lincoln the victory he needed to issue the Emancipation Proclamation. Chancellorsville was Lee\'s boldest win, and Gettysburg his costliest defeat. In the same week, Grant took Vicksburg and split the Confederacy along the Mississippi, and Chattanooga opened the road into Georgia. Together they trace how the war turned in 1863.',
    icon: '\u{2694}\u{FE0F}',
    ordering: 'chronological',
    battleIds: [167, 169, 164, 163, 166, 3, 165, 168],
    tags: ['American Civil War', 'Union', 'Confederacy', 'Lincoln'],
  },
  {
    slug: 'world-war-one-battles',
    title: 'Battles of World War I',
    seoTitle: 'Major Battles of World War I (WW1) in Order',
    description:
      'The major battles of the First World War in order: Tannenberg, the Marne, Verdun, Jutland, the Somme, Passchendaele and Caporetto, plus the war in the Middle East.',
    intro:
      'The First World War (1914 to 1918) was fought between the Allies, led by France, Britain and Russia and later the United States, and the Central Powers of Germany, Austria-Hungary and the Ottoman Empire. Its first weeks were mobile: Tannenberg destroyed a Russian army in the east, and the Marne stopped the German advance on Paris and led to the trench lines of the Western Front. Verdun and the Somme in 1916, and Passchendaele in 1917, show the cost of attacking those lines, with casualties counted in hundreds of thousands. Jutland was the war\'s great clash at sea, Caporetto nearly knocked Italy out, and Sarikamish and Aqaba show the war against the Ottomans.',
    icon: '\u{1FA96}',
    ordering: 'chronological',
    battleIds: [184, 185, 114, 15, 186, 9, 115, 187, 188],
    tags: ['World War I', 'WW1', 'Western Front', 'trench warfare'],
  },
  {
    slug: 'world-war-two-battles',
    title: 'Battles of World War II',
    seoTitle: 'Major Battles of World War II (WW2) in Order',
    description:
      'The major battles of the Second World War in order, from Dunkirk and the Battle of Britain to Stalingrad, Midway, D-Day, Okinawa and Berlin.',
    intro:
      'The Second World War (1939 to 1945) was fought between the Allies, led by Britain, the Soviet Union, the United States and China, and the Axis powers of Germany, Italy and Japan. In 1940 and 1941 the Axis was winning: Dunkirk saved the British army but not France, and the Battle of Britain and the sieges of Tobruk and Leningrad were fights to survive. In 1942 the war turned at the Coral Sea, Midway, Guadalcanal, El Alamein and Stalingrad, and Kursk confirmed the shift in 1943. From 1944 the Allies were on the attack, at Monte Cassino, D-Day, Arnhem, Leyte Gulf and the Bulge, until Iwo Jima, Okinawa and Berlin ended it.',
    icon: '\u{2708}\u{FE0F}',
    ordering: 'chronological',
    battleIds: [199, 197, 194, 198, 193, 11, 190, 189, 5, 13, 195, 6, 200, 196, 24, 25, 191, 192],
    tags: ['World War II', 'WW2', 'Allies', 'Axis'],
  },
];

export function getCollectionBySlug(slug: string): BattleCollection | undefined {
  return battleCollections.find(c => c.slug === slug);
}

export function getCollectionBattles(collection: BattleCollection): Battle[] {
  return collection.battleIds
    .map(id => allBattles.find(b => b.id === id))
    .filter((b): b is Battle => b !== undefined);
}
