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
    description:
      'Heroic defenses where warriors fought to the bitter end. These legendary last stands became symbols of courage and sacrifice that echo through history.',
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
];

export function getCollectionBySlug(slug: string): BattleCollection | undefined {
  return battleCollections.find(c => c.slug === slug);
}

export function getCollectionBattles(collection: BattleCollection): Battle[] {
  return collection.battleIds
    .map(id => allBattles.find(b => b.id === id))
    .filter((b): b is Battle => b !== undefined);
}
