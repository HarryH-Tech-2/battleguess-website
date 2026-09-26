import type { Battle } from '../types';

/**
 * Infobox-style facts for battle encyclopedia pages: who fought, who led,
 * how it ended and (where the figures are well established) the cost.
 *
 * These are shown as labelled fields in the Quick Facts box and mirrored
 * into the page's structured data, because answer engines extract labelled
 * facts far more reliably than facts buried in prose. Keep wording short and
 * conventional. Casualty figures for pre-modern battles are contested; give
 * a commonly cited range or leave the field out rather than invent precision.
 *
 * `wikipedia` is the exact English Wikipedia article title (with underscores).
 * When it is missing, the page falls back to a Wikipedia "Go" search for the
 * battle name, which resolves to the article whenever the title matches.
 */
export interface BattleDetails {
  belligerents: string;
  commanders?: string;
  result: string;
  casualties?: string;
  wikipedia?: string;
}

export const battleDetails: Record<number, BattleDetails> = {
  // ---- Colonial & Napoleonic ------------------------------------------
  1: {
    belligerents: 'Seventh Coalition (Britain, Netherlands, Hanover, Brunswick, Nassau and Prussia) vs the French Empire',
    commanders: 'Duke of Wellington and Gebhard von Blücher vs Napoleon Bonaparte',
    result: 'decisive Coalition victory that ended Napoleon\'s rule.',
    casualties: 'roughly 24,000 Coalition and 40,000 or more French killed, wounded or captured',
    wikipedia: 'Battle_of_Waterloo',
  },
  8: {
    belligerents: 'Royal Navy vs the combined French and Spanish fleets',
    commanders: 'Horatio Nelson vs Pierre-Charles Villeneuve and Federico Gravina',
    result: 'decisive British victory; Nelson was killed but 22 enemy ships were taken or destroyed.',
    wikipedia: 'Battle_of_Trafalgar',
  },
  12: {
    belligerents: 'French Empire vs the Russian Empire and the Austrian Empire',
    commanders: 'Napoleon Bonaparte vs Tsar Alexander I, Mikhail Kutuzov and Emperor Francis II',
    result: 'decisive French victory that ended the Third Coalition.',
    wikipedia: 'Battle_of_Austerlitz',
  },
  26: {
    belligerents: 'French Empire and allies vs the Russian Empire',
    commanders: 'Napoleon Bonaparte vs Mikhail Kutuzov',
    result: 'tactical French victory; the Russians withdrew intact and Moscow was abandoned rather than defended.',
    casualties: 'about 70,000 combined, among the bloodiest single days of the Napoleonic Wars',
    wikipedia: 'Battle_of_Borodino',
  },
  30: {
    belligerents: 'Empire of Japan vs the Russian Empire',
    commanders: 'Tōgō Heihachirō vs Zinovy Rozhestvensky',
    result: 'decisive Japanese victory; most of the Russian Baltic Fleet was sunk or captured.',
    wikipedia: 'Battle_of_Tsushima',
  },
  143: {
    belligerents: 'French Empire vs the Kingdom of Prussia and Saxony',
    commanders: 'Napoleon Bonaparte and Louis-Nicolas Davout vs the Duke of Brunswick and Prince Hohenlohe',
    result: 'decisive French victory that led to the collapse of the Prussian army.',
    wikipedia: 'Battle_of_Jena%E2%80%93Auerstedt',
  },
  145: {
    belligerents: 'Sixth Coalition (Russia, Prussia, Austria and Sweden) vs the French Empire and allies',
    commanders: 'Karl Philipp zu Schwarzenberg, Gebhard von Blücher and Jean-Baptiste Bernadotte vs Napoleon Bonaparte',
    result: 'decisive Coalition victory; the largest battle in Europe before the First World War.',
    wikipedia: 'Battle_of_Leipzig',
  },
  147: {
    belligerents: 'Grand Alliance (England, the Dutch Republic and the Holy Roman Empire) vs France and Bavaria',
    commanders: 'Duke of Marlborough and Prince Eugene of Savoy vs Camille de Tallard and Maximilian II Emanuel',
    result: 'decisive Grand Alliance victory that saved Vienna.',
    wikipedia: 'Battle_of_Blenheim',
  },
  148: {
    belligerents: 'British East India Company vs the Nawab of Bengal and French allies',
    commanders: 'Robert Clive vs Siraj ud-Daulah',
    result: 'decisive Company victory that began British rule in Bengal.',
    wikipedia: 'Battle_of_Plassey',
  },
  150: {
    belligerents: 'Royal Navy vs the French Navy',
    commanders: 'Horatio Nelson vs François-Paul Brueys d\'Aigalliers',
    result: 'decisive British victory that stranded Napoleon\'s army in Egypt.',
    wikipedia: 'Battle_of_the_Nile',
  },
  153: {
    belligerents: 'Kingdom of England (with Dutch support) vs the Spanish Empire',
    commanders: 'Charles Howard and Francis Drake vs the Duke of Medina Sidonia',
    result: 'English victory; the Armada was scattered and wrecked on its voyage home.',
    wikipedia: 'Spanish_Armada',
  },
  155: {
    belligerents: 'Tsardom of Russia vs the Swedish Empire',
    commanders: 'Peter the Great vs Charles XII',
    result: 'decisive Russian victory and the turning point of the Great Northern War.',
    wikipedia: 'Battle_of_Poltava',
  },
  158: {
    belligerents: 'Williamite forces (England, the Dutch Republic and Protestant Irish) vs Jacobite forces (Irish and French)',
    commanders: 'William III vs James II',
    result: 'Williamite victory; James II fled Ireland.',
    wikipedia: 'Battle_of_the_Boyne',
  },

  // ---- Ancient Greece & Rome ------------------------------------------
  2: {
    belligerents: 'Greek city-states led by Sparta vs the Achaemenid Persian Empire',
    commanders: 'Leonidas I vs Xerxes I',
    result: 'Persian victory; the Greek rearguard was annihilated after three days.',
    wikipedia: 'Battle_of_Thermopylae',
  },
  10: {
    belligerents: 'Athens and Plataea vs the Achaemenid Persian Empire',
    commanders: 'Miltiades vs Datis and Artaphernes',
    result: 'decisive Athenian victory that ended the first Persian invasion of Greece.',
    wikipedia: 'Battle_of_Marathon',
  },
  14: {
    belligerents: 'Carthage vs the Roman Republic',
    commanders: 'Hannibal vs Gaius Terentius Varro and Lucius Aemilius Paullus',
    result: 'decisive Carthaginian victory; the Roman army was encircled and destroyed.',
    casualties: 'ancient sources give 50,000 to 70,000 Roman dead; Carthaginian losses were far lighter',
    wikipedia: 'Battle_of_Cannae',
  },
  18: {
    belligerents: 'Roman Republic and Numidian allies vs Carthage',
    commanders: 'Scipio Africanus and Masinissa vs Hannibal',
    result: 'decisive Roman victory that ended the Second Punic War.',
    wikipedia: 'Battle_of_Zama',
  },
  20: {
    belligerents: 'Germanic tribes led by the Cherusci vs the Roman Empire',
    commanders: 'Arminius vs Publius Quinctilius Varus',
    result: 'decisive Germanic victory; three Roman legions were destroyed.',
    wikipedia: 'Battle_of_the_Teutoburg_Forest',
  },
  27: {
    belligerents: 'Greek city-states vs the Achaemenid Persian Empire',
    commanders: 'Themistocles and Eurybiades vs Xerxes I',
    result: 'decisive Greek naval victory; Xerxes withdrew most of his army from Greece.',
    wikipedia: 'Battle_of_Salamis',
  },
  28: {
    belligerents: 'Roman Republic vs a confederation of Gallic tribes',
    commanders: 'Julius Caesar vs Vercingetorix',
    result: 'decisive Roman victory; Vercingetorix surrendered and Gaul was conquered.',
    wikipedia: 'Battle_of_Alesia',
  },
  56: {
    belligerents: 'Greek city-states vs the Achaemenid Persian Empire',
    commanders: 'Pausanias vs Mardonius',
    result: 'decisive Greek victory that ended the second Persian invasion of Greece.',
    wikipedia: 'Battle_of_Plataea',
  },
  57: {
    belligerents: 'Thebes and the Boeotian League vs Sparta and the Peloponnesian League',
    commanders: 'Epaminondas vs Cleombrotus I',
    result: 'decisive Theban victory that broke Spartan military dominance.',
    wikipedia: 'Battle_of_Leuctra',
  },
  59: {
    belligerents: 'Caesar\'s forces vs the forces of Pompey and the Roman Senate',
    commanders: 'Julius Caesar vs Pompey the Great',
    result: 'decisive Caesarian victory; Pompey fled to Egypt and was murdered.',
    wikipedia: 'Battle_of_Pharsalus',
  },
  62: {
    belligerents: 'Eastern Roman Empire vs the Goths',
    commanders: 'Emperor Valens vs Fritigern',
    result: 'decisive Gothic victory; Valens and about two thirds of his army were killed.',
    wikipedia: 'Battle_of_Adrianople',
  },
  66: {
    belligerents: 'Forces of Constantine I vs forces of Maxentius',
    commanders: 'Constantine the Great vs Maxentius',
    result: 'decisive victory for Constantine, who became sole ruler of the Western Roman Empire.',
    wikipedia: 'Battle_of_the_Milvian_Bridge',
  },
  67: {
    belligerents: 'Kingdom of Macedon vs Athens, Thebes and allied Greek states',
    commanders: 'Philip II and Alexander the Great vs Chares and Theagenes',
    result: 'decisive Macedonian victory that established Macedonian control over Greece.',
    wikipedia: 'Battle_of_Chaeronea_(338_BC)',
  },
  71: {
    belligerents: 'Roman Republic vs the Parthian Empire',
    commanders: 'Marcus Licinius Crassus vs Surena',
    result: 'decisive Parthian victory; Crassus was killed.',
    wikipedia: 'Battle_of_Carrhae',
  },
  72: {
    belligerents: 'Second Triumvirate (Mark Antony and Octavian) vs the assassins of Caesar',
    commanders: 'Mark Antony and Octavian vs Marcus Junius Brutus and Gaius Cassius Longinus',
    result: 'decisive Triumvirate victory; Brutus and Cassius took their own lives.',
    wikipedia: 'Battle_of_Philippi',
  },

  // ---- Ancient Egypt & Mesopotamia ------------------------------------
  31: {
    belligerents: 'New Kingdom of Egypt vs the Hittite Empire',
    commanders: 'Ramesses II vs Muwatalli II',
    result: 'inconclusive; both sides claimed victory and it led to the earliest known surviving peace treaty.',
    wikipedia: 'Battle_of_Kadesh',
  },
  32: {
    belligerents: 'New Kingdom of Egypt vs a Canaanite coalition led by Kadesh and Megiddo',
    commanders: 'Thutmose III vs the King of Kadesh',
    result: 'Egyptian victory; the first battle in history recorded in reliable detail.',
    wikipedia: 'Battle_of_Megiddo_(15th_century_BC)',
  },
  33: {
    belligerents: 'Achaemenid Persian Empire vs the Twenty-sixth Dynasty of Egypt',
    commanders: 'Cambyses II vs Psamtik III',
    result: 'decisive Persian victory; Egypt became a Persian province.',
    wikipedia: 'Battle_of_Pelusium_(525_BC)',
  },
  38: {
    belligerents: 'Achaemenid Persian Empire vs the Neo-Babylonian Empire',
    commanders: 'Cyrus the Great vs Nabonidus and Belshazzar',
    result: 'Persian victory; Babylon fell with little resistance and the Neo-Babylonian Empire ended.',
    wikipedia: 'Fall_of_Babylon',
  },
  42: {
    belligerents: 'Macedon and the League of Corinth vs the Achaemenid Persian Empire',
    commanders: 'Alexander the Great vs Darius III',
    result: 'decisive Macedonian victory that effectively ended the Persian Empire.',
    wikipedia: 'Battle_of_Gaugamela',
  },
  43: {
    belligerents: 'Macedon and the League of Corinth vs the Achaemenid Persian Empire',
    commanders: 'Alexander the Great vs Darius III',
    result: 'decisive Macedonian victory; Darius fled and his family was captured.',
    wikipedia: 'Battle_of_Issus',
  },
  44: {
    belligerents: 'Forces of Octavian vs forces of Mark Antony and Ptolemaic Egypt',
    commanders: 'Octavian and Marcus Agrippa vs Mark Antony and Cleopatra',
    result: 'decisive victory for Octavian, who became Rome\'s first emperor as Augustus.',
    wikipedia: 'Battle_of_Actium',
  },
  45: {
    belligerents: 'Neo-Babylonian Empire vs the Kingdom of Judah',
    commanders: 'Nebuchadnezzar II vs Zedekiah',
    result: 'Babylonian victory; Jerusalem and Solomon\'s Temple were destroyed and the Judean elite exiled.',
    wikipedia: 'Siege_of_Jerusalem_(587_BC)',
  },

  // ---- Medieval Europe --------------------------------------------------
  4: {
    belligerents: 'Normans, Bretons and Flemings vs Anglo-Saxon England',
    commanders: 'William, Duke of Normandy vs King Harold Godwinson',
    result: 'decisive Norman victory; Harold was killed and William became King of England.',
    wikipedia: 'Battle_of_Hastings',
  },
  7: {
    belligerents: 'Kingdom of England vs the Kingdom of France',
    commanders: 'Henry V vs Charles d\'Albret, Constable of France',
    result: 'decisive English victory against a much larger French army.',
    wikipedia: 'Battle_of_Agincourt',
  },
  19: {
    belligerents: 'Franks and Aquitanians vs the Umayyad Caliphate',
    commanders: 'Charles Martel vs Abd al-Rahman al-Ghafiqi',
    result: 'decisive Frankish victory; the Umayyad advance into western Europe was halted.',
    wikipedia: 'Battle_of_Tours',
  },
  21: {
    belligerents: 'Kingdom of England vs the Kingdom of France and allies',
    commanders: 'Edward III and Edward the Black Prince vs Philip VI',
    result: 'decisive English victory; the longbow proved its worth against mounted knights.',
    wikipedia: 'Battle_of_Cr%C3%A9cy',
  },
  74: {
    belligerents: 'Kingdom of Scotland vs the Kingdom of England',
    commanders: 'Robert the Bruce vs Edward II',
    result: 'decisive Scottish victory and a landmark in the First War of Scottish Independence.',
    wikipedia: 'Battle_of_Bannockburn',
  },
  75: {
    belligerents: 'Ottoman Empire vs the Byzantine Empire and Genoese and Venetian volunteers',
    commanders: 'Mehmed II vs Constantine XI Palaiologos',
    result: 'decisive Ottoman victory; the Byzantine Empire ended after more than a thousand years.',
    wikipedia: 'Fall_of_Constantinople',
  },
  76: {
    belligerents: 'Kingdom of England and Gascony vs the Kingdom of France',
    commanders: 'Edward the Black Prince vs John II of France',
    result: 'decisive English victory; King John II was captured.',
    wikipedia: 'Battle_of_Poitiers',
  },
  78: {
    belligerents: 'Ayyubid Sultanate vs the Crusader Kingdom of Jerusalem',
    commanders: 'Saladin vs Guy of Lusignan',
    result: 'decisive Ayyubid victory; the Crusader army was destroyed and Jerusalem fell within months.',
    wikipedia: 'Battle_of_Hattin',
  },
  79: {
    belligerents: 'Seljuk Turks vs the Byzantine Empire',
    commanders: 'Alp Arslan vs Romanos IV Diogenes',
    result: 'decisive Seljuk victory; the emperor was captured and Anatolia opened to Turkish settlement.',
    wikipedia: 'Battle_of_Manzikert',
  },
  85: {
    belligerents: 'Kingdom of Poland and Grand Duchy of Lithuania vs the Teutonic Order',
    commanders: 'Władysław II Jagiełło and Vytautas vs Ulrich von Jungingen',
    result: 'decisive Polish-Lithuanian victory; the Grand Master and most of the Order\'s leadership were killed.',
    wikipedia: 'Battle_of_Grunwald',
  },
  86: {
    belligerents: 'Kingdom of Scotland vs the Kingdom of England',
    commanders: 'William Wallace and Andrew Moray vs John de Warenne, Earl of Surrey',
    result: 'decisive Scottish victory.',
    wikipedia: 'Battle_of_Stirling_Bridge',
  },
  93: {
    belligerents: 'Anglo-Saxon England vs Norway and Northumbrian rebels',
    commanders: 'Harold Godwinson vs Harald Hardrada and Tostig Godwinson',
    result: 'decisive English victory; Hardrada and Tostig were killed, three weeks before Hastings.',
    wikipedia: 'Battle_of_Stamford_Bridge',
  },
  94: {
    belligerents: 'Kingdom of England vs the Kingdom of France',
    commanders: 'Edward III vs Hugues Quiéret and Nicolas Béhuchet',
    result: 'decisive English naval victory; England controlled the Channel for the next generation.',
    wikipedia: 'Battle_of_Sluys',
  },

  // ---- Ottoman & Islamic Empires --------------------------------------
  17: {
    belligerents: 'Holy League (Spain, Venice, the Papal States and others) vs the Ottoman Empire',
    commanders: 'Don John of Austria vs Müezzinzade Ali Pasha',
    result: 'decisive Holy League victory; the last great battle fought mainly by oared galleys.',
    wikipedia: 'Battle_of_Lepanto',
  },
  95: {
    belligerents: 'Rashidun Caliphate vs the Byzantine Empire',
    commanders: 'Khalid ibn al-Walid vs Vahan',
    result: 'decisive Muslim victory; Byzantine rule in Syria ended.',
    wikipedia: 'Battle_of_the_Yarmuk',
  },
  97: {
    belligerents: 'Mongol Empire vs the Abbasid Caliphate',
    commanders: 'Hulagu Khan vs Caliph Al-Musta\'sim',
    result: 'decisive Mongol victory; Baghdad was sacked and the Abbasid Caliphate destroyed.',
    wikipedia: 'Siege_of_Baghdad_(1258)',
  },
  98: {
    belligerents: 'Mamluk Sultanate vs the Mongol Empire',
    commanders: 'Qutuz and Baibars vs Kitbuqa',
    result: 'decisive Mamluk victory; the first major defeat of a Mongol army that was not reversed.',
    wikipedia: 'Battle_of_Ain_Jalut',
  },
  99: {
    belligerents: 'Ottoman Empire vs the Kingdom of Hungary and allies',
    commanders: 'Suleiman the Magnificent vs Louis II of Hungary',
    result: 'decisive Ottoman victory; Louis II died fleeing and Hungary was partitioned.',
    wikipedia: 'Battle_of_Moh%C3%A1cs',
  },
  100: {
    belligerents: 'Holy Roman Empire and Habsburg Austria vs the Ottoman Empire',
    commanders: 'Niklas Graf Salm vs Suleiman the Magnificent',
    result: 'Ottoman withdrawal; the high-water mark of Ottoman expansion into central Europe.',
    wikipedia: 'Siege_of_Vienna_(1529)',
  },
  233: {
    belligerents: 'Holy League (Holy Roman Empire and the Polish-Lithuanian Commonwealth) vs the Ottoman Empire',
    commanders: 'John III Sobieski and Charles of Lorraine vs Kara Mustafa Pasha',
    result: 'decisive Holy League victory; the Ottoman siege was broken by the largest cavalry charge in history.',
    wikipedia: 'Battle_of_Vienna',
  },
  104: {
    belligerents: 'Timurid Empire vs the Ottoman Empire',
    commanders: 'Timur vs Bayezid I',
    result: 'decisive Timurid victory; Sultan Bayezid was captured.',
    wikipedia: 'Battle_of_Ankara',
  },
  111: {
    belligerents: 'Mughal forces of Babur vs the Delhi Sultanate',
    commanders: 'Babur vs Ibrahim Lodi',
    result: 'decisive Mughal victory that founded the Mughal Empire in India.',
    wikipedia: 'First_Battle_of_Panipat',
  },
  112: {
    belligerents: 'Knights Hospitaller and Maltese defenders vs the Ottoman Empire',
    commanders: 'Jean Parisot de Valette vs Mustafa Pasha and Piyale Pasha',
    result: 'decisive Hospitaller victory; the Ottoman siege failed.',
    wikipedia: 'Great_Siege_of_Malta',
  },

  // ---- East Asia --------------------------------------------------------
  118: {
    belligerents: 'Allied forces of Sun Quan and Liu Bei vs Cao Cao',
    commanders: 'Zhou Yu and Liu Bei vs Cao Cao',
    result: 'decisive allied victory that prevented Cao Cao from unifying China.',
    wikipedia: 'Battle_of_Red_Cliffs',
  },
  119: {
    belligerents: 'Eastern Army of Tokugawa Ieyasu vs the Western Army loyal to Toyotomi Hideyori',
    commanders: 'Tokugawa Ieyasu vs Ishida Mitsunari',
    result: 'decisive Tokugawa victory that led to the Tokugawa shogunate.',
    wikipedia: 'Battle_of_Sekigahara',
  },
  110: {
    belligerents: 'Abbasid Caliphate and Tibetan allies vs Tang China and Karluk mercenaries',
    commanders: 'Ziyad ibn Salih vs Gao Xianzhi',
    result: 'Abbasid victory; the end of Tang expansion into Central Asia.',
    wikipedia: 'Battle_of_Talas',
  },
  124: {
    belligerents: 'Joseon Korea and Ming China vs Japan',
    commanders: 'Yi Sun-sin and Chen Lin vs Shimazu Yoshihiro',
    result: 'decisive allied naval victory; the last battle of the Japanese invasions of Korea.',
    wikipedia: 'Battle_of_Noryang',
  },
  125: {
    belligerents: 'Joseon Korea vs Japan',
    commanders: 'Yi Sun-sin vs Tōdō Takatora and Katō Yoshiaki',
    result: 'decisive Korean victory; 13 Korean ships defeated a Japanese fleet of well over a hundred.',
    wikipedia: 'Battle_of_Myeongnyang',
  },
  132: {
    belligerents: 'Yuan (Mongol) dynasty vs the Southern Song dynasty',
    commanders: 'Zhang Hongfan vs Zhang Shijie',
    result: 'decisive Yuan victory; the last Song emperor died and the Song dynasty ended.',
    wikipedia: 'Battle_of_Yamen',
  },

  // ---- American Wars ----------------------------------------------------
  3: {
    belligerents: 'United States (Union) vs the Confederate States',
    commanders: 'George G. Meade vs Robert E. Lee',
    result: 'decisive Union victory and the turning point of the American Civil War.',
    casualties: 'about 51,000 killed, wounded, captured or missing across both armies over three days',
    wikipedia: 'Battle_of_Gettysburg',
  },
  16: {
    belligerents: 'United States vs Great Britain and German auxiliaries',
    commanders: 'Horatio Gates and Benedict Arnold vs John Burgoyne',
    result: 'decisive American victory; Burgoyne surrendered and France entered the war.',
    wikipedia: 'Battles_of_Saratoga',
  },
  22: {
    belligerents: 'United States and France vs Great Britain',
    commanders: 'George Washington and the Comte de Rochambeau vs Charles Cornwallis',
    result: 'decisive Franco-American victory; Cornwallis surrendered and the war was effectively won.',
    wikipedia: 'Siege_of_Yorktown',
  },
  29: {
    belligerents: 'American colonial militia vs Great Britain',
    commanders: 'William Prescott vs William Howe',
    result: 'British victory at heavy cost; the colonists were driven off only after running out of ammunition.',
    wikipedia: 'Battle_of_Bunker_Hill',
  },
  163: {
    belligerents: 'United States (Union) vs the Confederate States',
    commanders: 'George B. McClellan vs Robert E. Lee',
    result: 'tactically inconclusive but a strategic Union victory that ended Lee\'s first invasion of the North.',
    casualties: 'about 22,700 killed, wounded or missing, the bloodiest single day in American history',
    wikipedia: 'Battle_of_Antietam',
  },
  165: {
    belligerents: 'United States (Union) vs the Confederate States',
    commanders: 'Ulysses S. Grant vs John C. Pemberton',
    result: 'decisive Union victory; the Confederacy was split along the Mississippi.',
    wikipedia: 'Siege_of_Vicksburg',
  },
  170: {
    belligerents: 'United States vs Hessian troops in British service',
    commanders: 'George Washington vs Johann Rall',
    result: 'decisive American victory that revived the Revolution after a year of defeats.',
    wikipedia: 'Battle_of_Trenton',
  },
  173: {
    belligerents: 'United States vs Great Britain',
    commanders: 'Andrew Jackson vs Edward Pakenham',
    result: 'decisive American victory, fought after the peace treaty had been signed but before news arrived.',
    wikipedia: 'Battle_of_New_Orleans',
  },
  174: {
    belligerents: 'Republic of Texas vs Mexico',
    commanders: 'William B. Travis and James Bowie vs Antonio López de Santa Anna',
    result: 'Mexican victory; the entire Texian garrison was killed.',
    wikipedia: 'Battle_of_the_Alamo',
  },
  182: {
    belligerents: 'United Nations Command (chiefly the United States and South Korea) vs North Korea',
    commanders: 'Douglas MacArthur vs Choi Yong-kun',
    result: 'decisive UN victory; the amphibious landing cut North Korean supply lines and recaptured Seoul.',
    wikipedia: 'Battle_of_Inchon',
  },

  // ---- World Wars -------------------------------------------------------
  5: {
    belligerents: 'Soviet Union vs Germany and Axis allies (Romania, Italy, Hungary and Croatia)',
    commanders: 'Georgy Zhukov and Vasily Chuikov vs Friedrich Paulus and Erich von Manstein',
    result: 'decisive Soviet victory; the German Sixth Army was encircled and surrendered.',
    casualties: 'estimates approach two million killed, wounded, captured or missing on both sides',
    wikipedia: 'Battle_of_Stalingrad',
  },
  6: {
    belligerents: 'Allies (United States, United Kingdom, Canada and others) vs Germany',
    commanders: 'Dwight D. Eisenhower and Bernard Montgomery vs Gerd von Rundstedt and Erwin Rommel',
    result: 'Allied victory; the beachheads held and the liberation of western Europe began.',
    casualties: 'about 10,000 Allied casualties on 6 June, including roughly 4,400 dead',
    wikipedia: 'Normandy_landings',
  },
  9: {
    belligerents: 'British Empire and France vs Germany',
    commanders: 'Douglas Haig and Ferdinand Foch vs Erich von Falkenhayn and Fritz von Below',
    result: 'inconclusive; the Allies advanced about six miles in four and a half months.',
    casualties: 'more than one million killed, wounded or missing across all armies',
    wikipedia: 'Battle_of_the_Somme',
  },
  11: {
    belligerents: 'United States vs the Empire of Japan',
    commanders: 'Chester W. Nimitz, Frank Jack Fletcher and Raymond A. Spruance vs Isoroku Yamamoto and Chūichi Nagumo',
    result: 'decisive American victory; Japan lost four fleet carriers.',
    wikipedia: 'Battle_of_Midway',
  },
  13: {
    belligerents: 'Soviet Union vs Germany',
    commanders: 'Georgy Zhukov, Konstantin Rokossovsky and Nikolai Vatutin vs Erich von Manstein and Günther von Kluge',
    result: 'decisive Soviet victory; Germany\'s last major offensive on the Eastern Front failed.',
    wikipedia: 'Battle_of_Kursk',
  },
  15: {
    belligerents: 'France vs Germany',
    commanders: 'Philippe Pétain and Robert Nivelle vs Erich von Falkenhayn and Crown Prince Wilhelm',
    result: 'French victory; the longest battle of the First World War.',
    casualties: 'roughly 700,000 killed, wounded or missing across both sides',
    wikipedia: 'Battle_of_Verdun',
  },
  23: {
    belligerents: 'British Empire and France vs the Ottoman Empire and Germany',
    commanders: 'Ian Hamilton vs Otto Liman von Sanders and Mustafa Kemal',
    result: 'decisive Ottoman victory; the Allies evacuated the peninsula after eight months.',
    wikipedia: 'Gallipoli_campaign',
  },
  24: {
    belligerents: 'United States, United Kingdom and allies vs Germany',
    commanders: 'Dwight D. Eisenhower, Omar Bradley and Bernard Montgomery vs Gerd von Rundstedt and Walter Model',
    result: 'Allied victory; Germany\'s last major offensive in the West was defeated.',
    casualties: 'about 89,000 American casualties, the costliest battle in US Army history',
    wikipedia: 'Battle_of_the_Bulge',
  },
  25: {
    belligerents: 'United States vs the Empire of Japan',
    commanders: 'Holland Smith vs Tadamichi Kuribayashi',
    result: 'American victory; almost the entire Japanese garrison fought to the death.',
    wikipedia: 'Battle_of_Iwo_Jima',
  },
  184: {
    belligerents: 'German Empire vs the Russian Empire',
    commanders: 'Paul von Hindenburg and Erich Ludendorff vs Alexander Samsonov',
    result: 'decisive German victory; the Russian Second Army was destroyed.',
    wikipedia: 'Battle_of_Tannenberg',
  },
  185: {
    belligerents: 'France and the British Empire vs Germany',
    commanders: 'Joseph Joffre and John French vs Helmuth von Moltke the Younger',
    result: 'Allied victory that halted the German advance on Paris and led to trench warfare.',
    wikipedia: 'First_Battle_of_the_Marne',
  },
  186: {
    belligerents: 'Royal Navy vs the Imperial German Navy',
    commanders: 'John Jellicoe and David Beatty vs Reinhard Scheer and Franz Hipper',
    result: 'inconclusive; Britain lost more ships but kept command of the North Sea.',
    wikipedia: 'Battle_of_Jutland',
  },
  189: {
    belligerents: 'British Empire and allies vs Germany and Italy',
    commanders: 'Bernard Montgomery vs Erwin Rommel',
    result: 'decisive Allied victory and the turning point of the war in North Africa.',
    wikipedia: 'Second_Battle_of_El_Alamein',
  },
  190: {
    belligerents: 'United States and allies vs the Empire of Japan',
    commanders: 'Alexander Vandegrift and William Halsey vs Harukichi Hyakutake and Isoroku Yamamoto',
    result: 'decisive Allied victory; the first major Allied land offensive against Japan.',
    wikipedia: 'Guadalcanal_campaign',
  },
  191: {
    belligerents: 'United States and allies vs the Empire of Japan',
    commanders: 'Simon Bolivar Buckner Jr. vs Mitsuru Ushijima',
    result: 'American victory; the largest amphibious assault of the Pacific War.',
    wikipedia: 'Battle_of_Okinawa',
  },
  192: {
    belligerents: 'Soviet Union and Poland vs Germany',
    commanders: 'Georgy Zhukov and Ivan Konev vs Helmuth Weidling',
    result: 'decisive Soviet victory; Hitler died in his bunker and the city surrendered.',
    wikipedia: 'Battle_of_Berlin',
  },
  196: {
    belligerents: 'United States and Australia vs the Empire of Japan',
    commanders: 'William Halsey and Thomas Kinkaid vs Takeo Kurita and Jisaburō Ozawa',
    result: 'decisive Allied victory; the largest naval battle of the Second World War.',
    wikipedia: 'Battle_of_Leyte_Gulf',
  },
  197: {
    belligerents: 'United Kingdom vs Germany and Italy',
    commanders: 'Hugh Dowding and Keith Park vs Hermann Göring',
    result: 'decisive British victory; the first major campaign fought entirely by air forces.',
    wikipedia: 'Battle_of_Britain',
  },
  198: {
    belligerents: 'Soviet Union vs Germany and Finland',
    commanders: 'Georgy Zhukov and Leonid Govorov vs Wilhelm Ritter von Leeb and Georg von Küchler',
    result: 'Soviet victory; the 872-day siege was lifted in January 1944.',
    casualties: 'more than a million civilians died, most from starvation',
    wikipedia: 'Siege_of_Leningrad',
  },
  199: {
    belligerents: 'United Kingdom, France and Belgium vs Germany',
    commanders: 'Lord Gort and Bertram Ramsay vs Gerd von Rundstedt',
    result: 'German victory on the ground, but more than 338,000 Allied soldiers were evacuated by sea.',
    wikipedia: 'Dunkirk_evacuation',
  },
  200: {
    belligerents: 'United Kingdom, United States and Poland vs Germany',
    commanders: 'Bernard Montgomery and Roy Urquhart vs Walter Model and Wilhelm Bittrich',
    result: 'German victory; the attempt to seize the Rhine bridge failed.',
    wikipedia: 'Battle_of_Arnhem',
  },

  // ---- South America ----------------------------------------------------
  201: {
    belligerents: 'Spanish conquistadors vs the Inca Empire',
    commanders: 'Francisco Pizarro vs Atahualpa',
    result: 'Spanish victory; the Inca emperor was captured and later executed.',
    wikipedia: 'Battle_of_Cajamarca',
  },
  202: {
    belligerents: 'Spanish conquistadors and indigenous allies (chiefly Tlaxcala) vs the Aztec Empire',
    commanders: 'Hernán Cortés vs Cuauhtémoc',
    result: 'Spanish and allied victory; Tenochtitlan fell and the Aztec Empire ended.',
    wikipedia: 'Fall_of_Tenochtitlan',
  },
  205: {
    belligerents: 'Patriot forces of New Granada and Venezuela vs the Spanish royalists',
    commanders: 'Simón Bolívar vs José María Barreiro',
    result: 'decisive Patriot victory that secured the independence of New Granada.',
    wikipedia: 'Battle_of_Boyac%C3%A1',
  },
  206: {
    belligerents: 'Gran Colombia vs the Spanish royalists',
    commanders: 'Simón Bolívar vs Miguel de la Torre',
    result: 'decisive Patriot victory that secured Venezuelan independence.',
    wikipedia: 'Battle_of_Carabobo',
  },
  207: {
    belligerents: 'Army of the Andes (Argentina and Chile) vs the Spanish royalists',
    commanders: 'José de San Martín and Bernardo O\'Higgins vs Rafael Maroto',
    result: 'decisive Patriot victory that opened the way to Santiago.',
    wikipedia: 'Battle_of_Chacabuco',
  },
  208: {
    belligerents: 'Army of the Andes (Argentina and Chile) vs the Spanish royalists',
    commanders: 'José de San Martín vs Mariano Osorio',
    result: 'decisive Patriot victory that secured Chilean independence.',
    wikipedia: 'Battle_of_Maip%C3%BA',
  },
  209: {
    belligerents: 'Peruvian and Gran Colombian patriots vs the Spanish royalists',
    commanders: 'Antonio José de Sucre vs José de la Serna',
    result: 'decisive Patriot victory that ended Spanish rule in South America.',
    wikipedia: 'Battle_of_Ayacucho',
  },
  218: {
    belligerents: 'Mexico vs the Second French Empire',
    commanders: 'Ignacio Zaragoza vs Charles de Lorencez',
    result: 'Mexican victory, commemorated as Cinco de Mayo.',
    wikipedia: 'Battle_of_Puebla',
  },
  // ---- American Wars (continued) --------------------------------------
  164: {
    belligerents: 'United States (Union) vs the Confederate States',
    commanders: 'Ulysses S. Grant and Don Carlos Buell vs Albert Sidney Johnston and P. G. T. Beauregard',
    result: 'Union victory; Johnston was killed and the Confederate surprise attack was reversed on the second day.',
    casualties: 'about 23,700 killed, wounded or missing across both armies',
    wikipedia: 'Battle_of_Shiloh',
  },
  166: {
    belligerents: 'Confederate States vs the United States (Union)',
    commanders: 'Robert E. Lee and Stonewall Jackson vs Joseph Hooker',
    result: 'Confederate victory against an army twice its size; Jackson was mortally wounded by his own men.',
    casualties: 'about 30,000 killed, wounded or missing across both armies',
    wikipedia: 'Battle_of_Chancellorsville',
  },
  167: {
    belligerents: 'Confederate States vs the United States',
    commanders: 'P. G. T. Beauregard vs Robert Anderson',
    result: 'Confederate victory; the Union garrison surrendered after a 34-hour bombardment and the Civil War began.',
    casualties: 'no one was killed during the bombardment itself',
    wikipedia: 'Battle_of_Fort_Sumter',
  },
  168: {
    belligerents: 'United States (Union) vs the Confederate States',
    commanders: 'Ulysses S. Grant vs Braxton Bragg',
    result: 'decisive Union victory; the siege of Chattanooga was broken and the road to Atlanta opened.',
    wikipedia: 'Chattanooga_campaign',
  },
  169: {
    belligerents: 'Confederate States vs the United States (Union)',
    commanders: 'P. G. T. Beauregard and Joseph E. Johnston vs Irvin McDowell',
    result: 'Confederate victory in the first major battle of the war; the Union army fled back to Washington.',
    wikipedia: 'First_Battle_of_Bull_Run',
  },
  171: {
    belligerents: 'United States vs Great Britain',
    commanders: 'Daniel Morgan vs Banastre Tarleton',
    result: 'decisive American victory; Tarleton\'s force was almost entirely killed or captured.',
    wikipedia: 'Battle_of_Cowpens',
  },
  172: {
    belligerents: 'United States vs Great Britain',
    commanders: 'George Washington vs Henry Clinton',
    result: 'tactically inconclusive; the Continental Army held the field and the British continued their march to New York.',
    wikipedia: 'Battle_of_Monmouth',
  },
  175: {
    belligerents: 'United States vs Mexico',
    commanders: 'Zachary Taylor vs Antonio López de Santa Anna',
    result: 'American victory; the larger Mexican army withdrew after two days of fighting.',
    wikipedia: 'Battle_of_Buena_Vista',
  },
  176: {
    belligerents: 'United States vs Mexico',
    commanders: 'Winfield Scott vs Nicolás Bravo and Antonio López de Santa Anna',
    result: 'American victory; the castle fell and Mexico City was occupied the next day.',
    wikipedia: 'Battle_of_Chapultepec',
  },
  177: {
    belligerents: 'United States and Cuban insurgents vs Spain',
    commanders: 'William Rufus Shafter and Joseph Wheeler (with Theodore Roosevelt\'s Rough Riders) vs Arsenio Linares',
    result: 'American victory; the heights above Santiago were taken and the city surrendered two weeks later.',
    wikipedia: 'Battle_of_San_Juan_Hill',
  },
  178: {
    belligerents: 'United States vs Spain',
    commanders: 'George Dewey vs Patricio Montojo',
    result: 'decisive American victory; the Spanish Pacific squadron was destroyed in a morning.',
    wikipedia: 'Battle_of_Manila_Bay',
  },
  179: {
    belligerents: 'United States and South Vietnam vs North Vietnam',
    commanders: 'Harold G. Moore vs Nguyễn Hữu An and Chu Huy Mân',
    result: 'both sides claimed victory; the first major battle between the US Army and the North Vietnamese Army.',
    wikipedia: 'Battle_of_Ia_Drang',
  },
  180: {
    belligerents: 'United States and South Vietnam vs North Vietnam',
    commanders: 'William Westmoreland and David E. Lownds vs Võ Nguyên Giáp',
    result: 'the Marine base held through a 77-day siege and was relieved, then abandoned by the Americans months later.',
    wikipedia: 'Battle_of_Khe_Sanh',
  },
  181: {
    belligerents: 'North Vietnam and the Viet Cong vs South Vietnam, the United States and allies',
    commanders: 'Võ Nguyên Giáp and Văn Tiến Dũng vs William Westmoreland and Nguyễn Văn Thiệu',
    result: 'a military defeat for the attackers but a political turning point that undermined American support for the war.',
    wikipedia: 'Tet_Offensive',
  },
  183: {
    belligerents: 'United Nations Command (chiefly the US 1st Marine Division) vs China',
    commanders: 'Oliver P. Smith and Edward Almond vs Song Shilun',
    result: 'Chinese strategic victory; the UN forces fought their way out of encirclement and were evacuated by sea from Hungnam.',
    wikipedia: 'Battle_of_Chosin_Reservoir',
  },

  // ---- Ancient Egypt & Mesopotamia (continued) -------------------------
  34: {
    belligerents: 'New Kingdom of Egypt vs the Sea Peoples',
    commanders: 'Ramesses III',
    result: 'decisive Egyptian victory; the Sea Peoples\' fleet was destroyed in the mouths of the Nile.',
    wikipedia: 'Battle_of_the_Delta',
  },
  35: {
    belligerents: 'Neo-Babylonian Empire and the Medes vs Egypt and the remnants of Assyria',
    commanders: 'Nebuchadnezzar II vs Necho II',
    result: 'decisive Babylonian victory; Assyria was finished and Egypt lost its hold on Syria.',
    wikipedia: 'Battle_of_Carchemish',
  },
  36: {
    belligerents: 'Neo-Assyrian Empire vs the Kingdom of Judah',
    commanders: 'Sennacherib vs the garrison of King Hezekiah',
    result: 'Assyrian victory; the city was stormed and its people deported, as shown on the Lachish reliefs.',
    wikipedia: 'Siege_of_Lachish',
  },
  37: {
    belligerents: 'Babylonians and Medes vs the Neo-Assyrian Empire',
    commanders: 'Nabopolassar and Cyaxares vs Sin-shar-ishkun',
    result: 'decisive Babylonian-Median victory; the Assyrian capital was destroyed and the empire collapsed.',
    wikipedia: 'Battle_of_Nineveh_(612_BC)',
  },
  39: {
    belligerents: 'Neo-Assyrian Empire vs a coalition of Levantine kings led by Damascus, Hamath and Israel',
    commanders: 'Shalmaneser III vs Hadadezer of Damascus, Irhuleni of Hamath and Ahab of Israel',
    result: 'disputed; Assyria claimed victory but its advance into Syria was halted for years.',
    wikipedia: 'Battle_of_Qarqar',
  },
  40: {
    belligerents: 'Ptolemaic Egypt vs the Seleucid Empire',
    commanders: 'Ptolemy IV vs Antiochus III',
    result: 'Ptolemaic victory; one of the largest battles of the Hellenistic world, with elephants on both sides.',
    wikipedia: 'Battle_of_Raphia',
  },
  41: {
    belligerents: 'Macedon vs the Phoenician city of Tyre',
    commanders: 'Alexander the Great vs King Azemilcus',
    result: 'Macedonian victory after a seven-month siege and the building of a causeway to the island city.',
    wikipedia: 'Siege_of_Tyre_(332_BC)',
  },
  46: {
    belligerents: 'Achaemenid Persian Empire vs the Kingdom of Lydia',
    commanders: 'Cyrus the Great vs Croesus',
    result: 'decisive Persian victory; Lydia was annexed and Croesus captured at Sardis.',
    wikipedia: 'Battle_of_Thymbra',
  },
  47: {
    belligerents: 'Achaemenid Persian Empire vs the Neo-Babylonian Empire',
    commanders: 'Cyrus the Great vs Nabonidus',
    result: 'decisive Persian victory that opened the road to Babylon, which fell days later.',
    wikipedia: 'Battle_of_Opis',
  },
  48: {
    belligerents: 'Theban Egypt vs the Hyksos',
    commanders: 'Ahmose I vs Khamudi',
    result: 'Egyptian victory; the Hyksos were expelled and the New Kingdom began.',
  },
  49: {
    belligerents: 'New Kingdom of Egypt vs the Sea Peoples',
    commanders: 'Ramesses III',
    result: 'Egyptian victory on land, fought shortly before the naval Battle of the Delta.',
    wikipedia: 'Battle_of_Djahy',
  },
  50: {
    belligerents: 'New Kingdom of Egypt vs the Kingdom of Kush',
    commanders: 'Thutmose I',
    result: 'Egyptian victory; the frontier was pushed south beyond the Third Cataract of the Nile.',
  },
  51: {
    belligerents: 'Neo-Assyrian Empire vs Elam',
    commanders: 'Ashurbanipal vs Teumman',
    result: 'decisive Assyrian victory; the Elamite king was killed and beheaded.',
    wikipedia: 'Battle_of_Ulai',
  },
  52: {
    belligerents: 'Neo-Assyrian Empire vs Babylon',
    commanders: 'Sennacherib vs Mushezib-Marduk',
    result: 'Assyrian victory; the city was razed and its waters diverted over the ruins.',
  },
  53: {
    belligerents: 'Neo-Assyrian Empire vs a Babylonian and Elamite coalition',
    commanders: 'Sennacherib vs Humban-nimena and Mushezib-Marduk',
    result: 'disputed; both sides claimed victory in one of the bloodiest battles of the ancient Near East.',
    wikipedia: 'Battle_of_Halule',
  },
  54: {
    belligerents: 'Neo-Assyrian Empire vs Kushite Egypt',
    commanders: 'Esarhaddon vs Taharqa',
    result: 'Assyrian victory; Memphis was taken and Assyria briefly ruled Lower Egypt.',
  },
  55: {
    belligerents: 'Elam and its allies vs the Third Dynasty of Ur',
    commanders: 'Kindattu vs Ibbi-Sin',
    result: 'Elamite victory; Ur was sacked and the last Sumerian king carried off into captivity.',
  },

  // ---- Ancient Greece & Rome (continued) --------------------------------
  58: {
    belligerents: 'Macedon and the League of Corinth vs the Achaemenid Persian Empire',
    commanders: 'Alexander the Great vs the Persian satraps and Memnon of Rhodes',
    result: 'decisive Macedonian victory; Alexander\'s first battle in Asia opened western Anatolia to him.',
    wikipedia: 'Battle_of_the_Granicus',
  },
  60: {
    belligerents: 'Carthage vs the Roman Republic',
    commanders: 'Hannibal vs Gaius Flaminius',
    result: 'decisive Carthaginian victory; a whole Roman army was ambushed in fog beside the lake and Flaminius killed.',
    casualties: 'about 15,000 Romans killed and as many captured',
    wikipedia: 'Battle_of_Lake_Trasimene',
  },
  61: {
    belligerents: 'Roman Republic and Aetolian allies vs the Kingdom of Macedon',
    commanders: 'Titus Quinctius Flamininus vs Philip V',
    result: 'decisive Roman victory; the legion beat the phalanx and Macedon lost control of Greece.',
    wikipedia: 'Battle_of_Cynoscephalae',
  },
  63: {
    belligerents: 'Western Roman Empire and Visigoths vs the Huns and their allies',
    commanders: 'Flavius Aetius and Theodoric I vs Attila',
    result: 'Roman and Visigothic victory; Attila withdrew from Gaul, though Theodoric was killed.',
    wikipedia: 'Battle_of_the_Catalaunian_Plains',
  },
  64: {
    belligerents: 'Roman Republic vs the Kingdom of Macedon',
    commanders: 'Lucius Aemilius Paullus vs Perseus',
    result: 'decisive Roman victory that ended the Macedonian monarchy.',
    wikipedia: 'Battle_of_Pydna',
  },
  65: {
    belligerents: 'Roman Republic vs Syracuse and its Carthaginian allies',
    commanders: 'Marcus Claudius Marcellus vs Hippocrates and Epicydes, with Archimedes directing the defences',
    result: 'Roman victory after a two-year siege; Archimedes was killed in the sack.',
    wikipedia: 'Siege_of_Syracuse_(213%E2%80%93212_BC)',
  },
  68: {
    belligerents: 'Carthage vs the Roman Republic',
    commanders: 'Hannibal vs Tiberius Sempronius Longus',
    result: 'decisive Carthaginian victory; Hannibal\'s first major battle in Italy.',
    wikipedia: 'Battle_of_the_Trebia',
  },
  69: {
    belligerents: 'Roman Republic vs Carthage',
    commanders: 'Gaius Claudius Nero and Marcus Livius Salinator vs Hasdrubal Barca',
    result: 'decisive Roman victory; Hasdrubal was killed and Hannibal lost his last hope of reinforcement.',
    wikipedia: 'Battle_of_the_Metaurus',
  },
  70: {
    belligerents: 'Roman Republic vs the Kingdom of Pontus',
    commanders: 'Julius Caesar vs Pharnaces II',
    result: 'decisive Roman victory in a few hours, reported to Rome as "veni, vidi, vici".',
    wikipedia: 'Battle_of_Zela',
  },
  73: {
    belligerents: 'Roman Empire vs the Sicarii rebels',
    commanders: 'Lucius Flavius Silva vs Eleazar ben Ya\'ir',
    result: 'Roman victory; according to Josephus the defenders killed themselves rather than surrender.',
    wikipedia: 'Siege_of_Masada',
  },

  // ---- Colonial & Napoleonic (continued) -------------------------------
  144: {
    belligerents: 'French Empire and allies vs the Austrian Empire',
    commanders: 'Napoleon Bonaparte vs Archduke Charles',
    result: 'French victory that ended the War of the Fifth Coalition.',
    casualties: 'roughly 70,000 to 80,000 killed, wounded or captured across both armies',
    wikipedia: 'Battle_of_Wagram',
  },
  146: {
    belligerents: 'Kingdom of Prussia vs the Habsburg Monarchy',
    commanders: 'Frederick the Great vs Prince Charles of Lorraine and Leopold von Daun',
    result: 'decisive Prussian victory won by the oblique order against a much larger army.',
    wikipedia: 'Battle_of_Leuthen',
  },
  149: {
    belligerents: 'Kingdom of Prussia vs France and the Holy Roman Empire',
    commanders: 'Frederick the Great vs the Prince de Soubise and Joseph of Saxe-Hildburghausen',
    result: 'decisive Prussian victory in under two hours.',
    wikipedia: 'Battle_of_Rossbach',
  },
  151: {
    belligerents: 'French Republic vs the Habsburg Monarchy',
    commanders: 'Napoleon Bonaparte and Louis Desaix vs Michael von Melas',
    result: 'French victory snatched from defeat by Desaix\'s late arrival; Desaix was killed.',
    wikipedia: 'Battle_of_Marengo',
  },
  152: {
    belligerents: 'Britain, Portugal and Spain vs the French Empire',
    commanders: 'Duke of Wellington vs Joseph Bonaparte and Jean-Baptiste Jourdan',
    result: 'decisive Allied victory that ended French rule in Spain.',
    wikipedia: 'Battle_of_Vitoria',
  },
  154: {
    belligerents: 'Kingdom of France vs the Spanish Empire',
    commanders: 'Louis, Duc d\'Enghien (the Great Condé) vs Francisco de Melo',
    result: 'decisive French victory that ended the reputation of the Spanish tercios.',
    wikipedia: 'Battle_of_Rocroi',
  },
  156: {
    belligerents: 'Sweden and Saxony vs the Holy Roman Empire and the Catholic League',
    commanders: 'Gustavus Adolphus vs Count Tilly',
    result: 'decisive Protestant victory, the first major one of the Thirty Years\' War.',
    wikipedia: 'Battle_of_Breitenfeld_(1631)',
  },
  157: {
    belligerents: 'Sweden and Protestant allies vs the Holy Roman Empire',
    commanders: 'Gustavus Adolphus vs Albrecht von Wallenstein',
    result: 'Swedish victory, but Gustavus Adolphus was killed in the fighting.',
    wikipedia: 'Battle_of_L%C3%BCtzen_(1632)',
  },
  159: {
    belligerents: 'Russian Empire vs the Ottoman Empire',
    commanders: 'Alexei Orlov and Samuel Greig vs Hüsameddin Pasha',
    result: 'decisive Russian victory; the Ottoman fleet was burned at anchor.',
    wikipedia: 'Battle_of_Chesma',
  },
  160: {
    belligerents: 'Great Britain vs Spain and France',
    commanders: 'George Augustus Eliott vs the Duc de Crillon',
    result: 'British victory; the garrison held out for more than three years and the siege was abandoned.',
    wikipedia: 'Great_Siege_of_Gibraltar',
  },
  161: {
    belligerents: 'Great Britain vs Spain',
    commanders: 'John Jervis, with Horatio Nelson, vs José de Córdoba',
    result: 'British victory over a fleet nearly twice its size.',
    wikipedia: 'Battle_of_Cape_St_Vincent_(1797)',
  },
  162: {
    belligerents: 'French Empire vs the Russian Empire',
    commanders: 'Napoleon Bonaparte vs Levin August von Bennigsen',
    result: 'decisive French victory that led directly to the Treaties of Tilsit.',
    wikipedia: 'Battle_of_Friedland',
  },

  // ---- East Asia (continued) --------------------------------------------
  120: {
    belligerents: 'State of Qin vs the State of Zhao',
    commanders: 'Bai Qi vs Zhao Kuo',
    result: 'decisive Qin victory; tradition says the surrendered Zhao army was executed almost to a man.',
    wikipedia: 'Battle_of_Changping',
  },
  121: {
    belligerents: 'Tokugawa shogunate vs the Toyotomi clan',
    commanders: 'Tokugawa Ieyasu vs Toyotomi Hideyori and Sanada Yukimura',
    result: 'Tokugawa victory; the Toyotomi line was destroyed and Japan entered two centuries of peace.',
    wikipedia: 'Siege_of_Osaka',
  },
  122: {
    belligerents: 'Oda and Tokugawa clans vs the Takeda clan',
    commanders: 'Oda Nobunaga and Tokugawa Ieyasu vs Takeda Katsuyori',
    result: 'decisive Oda-Tokugawa victory; massed arquebus volleys broke the famed Takeda cavalry.',
    wikipedia: 'Battle_of_Nagashino',
  },
  123: {
    belligerents: 'Tang China and Silla vs the Baekje restoration forces and Yamato Japan',
    commanders: 'Liu Rengui vs Abe no Hirafu',
    result: 'decisive Tang-Silla victory; Japan withdrew from the Korean peninsula for nearly a thousand years.',
    wikipedia: 'Battle_of_Baekgang',
  },
  126: {
    belligerents: 'Eastern Jin vs Former Qin',
    commanders: 'Xie Xuan and Xie Shi vs Fu Jian',
    result: 'decisive Jin victory against overwhelming numbers; the Former Qin state disintegrated.',
    wikipedia: 'Battle_of_Fei_River',
  },
  127: {
    belligerents: 'Kamakura shogunate vs the Yuan dynasty and Goryeo',
    commanders: 'Hōjō Tokimune\'s samurai vs Kublai Khan\'s generals Hindu and Hong Dagu',
    result: 'Japanese victory; the invasion fleet withdrew after a day of fighting and a storm.',
    wikipedia: 'Mongol_invasions_of_Japan',
  },
  128: {
    belligerents: 'Goguryeo vs Sui China',
    commanders: 'Eulji Mundeok vs Yu Zhongwen and Yuwen Shu',
    result: 'decisive Goguryeo victory; the Sui army was all but annihilated on the retreat.',
    wikipedia: 'Battle_of_Salsu',
  },
  129: {
    belligerents: 'Minamoto clan vs the Taira clan',
    commanders: 'Minamoto no Yoshitsune vs Taira no Tomomori',
    result: 'decisive Minamoto victory; the child emperor Antoku drowned and the Taira were destroyed.',
    wikipedia: 'Battle_of_Dan-no-ura',
  },
  130: {
    belligerents: 'Qing dynasty and Wu Sangui\'s Ming troops vs Li Zicheng\'s Shun dynasty',
    commanders: 'Dorgon and Wu Sangui vs Li Zicheng',
    result: 'decisive Qing victory; the Manchus entered Beijing and founded China\'s last dynasty.',
    wikipedia: 'Battle_of_Shanhai_Pass',
  },
  131: {
    belligerents: 'Later Jin (Manchus) vs Ming China and Joseon',
    commanders: 'Nurhaci vs Yang Hao',
    result: 'decisive Later Jin victory; four converging Ming columns were defeated one at a time.',
    wikipedia: 'Battle_of_Sarh%C5%AB',
  },
  133: {
    belligerents: 'Takeda clan vs the Uesugi clan',
    commanders: 'Takeda Shingen vs Uesugi Kenshin',
    result: 'inconclusive; both sides claimed victory after the bloodiest of their five battles on the plain.',
    wikipedia: 'Battles_of_Kawanakajima',
  },
  134: {
    belligerents: 'Oda clan vs the Imagawa clan',
    commanders: 'Oda Nobunaga vs Imagawa Yoshimoto',
    result: 'decisive Oda victory; Yoshimoto was killed in a surprise attack and Nobunaga\'s rise began.',
    wikipedia: 'Battle_of_Okehazama',
  },
  135: {
    belligerents: 'Ming China and Joseon vs Japan',
    commanders: 'Li Rusong vs Konishi Yukinaga',
    result: 'Ming-Joseon victory; the Japanese abandoned Pyongyang and fell back towards Seoul.',
    wikipedia: 'Siege_of_Pyongyang_(1593)',
  },
  136: {
    belligerents: 'Cao Cao vs Yuan Shao',
    commanders: 'Cao Cao vs Yuan Shao',
    result: 'decisive victory for Cao Cao, who burned Yuan Shao\'s supply depot and became master of northern China.',
    wikipedia: 'Battle_of_Guandu',
  },
  137: {
    belligerents: 'State of Wu, with Cai and Tang, vs the State of Chu',
    commanders: 'King Helü of Wu, Wu Zixu and Sun Wu (Sun Tzu) vs Nang Wa',
    result: 'decisive Wu victory; the Chu capital Ying was captured.',
    wikipedia: 'Battle_of_Boju',
  },
  138: {
    belligerents: 'Tang loyalists vs the Yan rebels of the An Lushan Rebellion',
    commanders: 'Zhang Xun and Xu Yuan vs Yin Ziqi',
    result: 'Yan victory after a ten-month siege, but the defence held up the rebel advance long enough to save the Tang.',
    wikipedia: 'Battle_of_Suiyang',
  },
  139: {
    belligerents: 'Eastern Wu vs Shu Han',
    commanders: 'Lu Xun vs Liu Bei',
    result: 'decisive Wu victory; Liu Bei\'s camps were burned and he died the following year.',
    wikipedia: 'Battle_of_Xiaoting',
  },
  140: {
    belligerents: 'Tang dynasty vs the Xia and Zheng states',
    commanders: 'Li Shimin vs Dou Jiande',
    result: 'decisive Tang victory; Dou Jiande was captured and Wang Shichong surrendered Luoyang.',
    wikipedia: 'Battle_of_Hulao',
  },
  141: {
    belligerents: 'Japan vs Joseon Korea',
    commanders: 'Konishi Yukinaga vs Jeong Bal',
    result: 'Japanese victory in the opening battle of the Imjin War; the fortress fell in a day.',
    wikipedia: 'Siege_of_Busanjin',
  },
  142: {
    belligerents: 'Empire of Japan vs the Russian Empire',
    commanders: 'Ōyama Iwao vs Aleksey Kuropatkin',
    result: 'Japanese victory in the largest land battle fought before the First World War.',
    casualties: 'around 165,000 killed, wounded or captured across both armies',
    wikipedia: 'Battle_of_Mukden',
  },

  // ---- Medieval Europe (continued) --------------------------------------
  77: {
    belligerents: 'Kingdom of France vs a coalition of the Holy Roman Empire, England and Flanders',
    commanders: 'Philip II Augustus vs Emperor Otto IV',
    result: 'decisive French victory that secured Philip\'s conquests and toppled Otto IV.',
    wikipedia: 'Battle_of_Bouvines',
  },
  80: {
    belligerents: 'Lombard League vs the Holy Roman Empire',
    commanders: 'Guido da Landriano vs Frederick Barbarossa',
    result: 'Lombard victory; the emperor was forced to recognise the autonomy of the Italian cities.',
    wikipedia: 'Battle_of_Legnano',
  },
  81: {
    belligerents: 'House of York vs the House of Lancaster',
    commanders: 'Edward IV vs Henry Beaufort, Duke of Somerset',
    result: 'decisive Yorkist victory, fought in a snowstorm and reputed to be the bloodiest battle on English soil.',
    wikipedia: 'Battle_of_Towton',
  },
  82: {
    belligerents: 'Crusaders of the Third Crusade vs the Ayyubid Sultanate',
    commanders: 'Richard I, Philip II and Guy of Lusignan vs Saladin',
    result: 'Crusader victory after a two-year siege; Acre became the capital of the Crusader states.',
    wikipedia: 'Siege_of_Acre_(1189%E2%80%931191)',
  },
  83: {
    belligerents: 'Albigensian Crusaders vs Aragon and Toulouse',
    commanders: 'Simon de Montfort vs Peter II of Aragon and Raymond VI of Toulouse',
    result: 'decisive Crusader victory; King Peter II was killed.',
    wikipedia: 'Battle_of_Muret',
  },
  84: {
    belligerents: 'Christian kingdoms of Castile, Aragon, Navarre and Portugal vs the Almohad Caliphate',
    commanders: 'Alfonso VIII of Castile vs Muhammad al-Nasir',
    result: 'decisive Christian victory and the turning point of the Reconquista.',
    wikipedia: 'Battle_of_Las_Navas_de_Tolosa',
  },
  87: {
    belligerents: 'Ottoman Empire and Serbian vassals vs a Crusader coalition led by Hungary, France and Burgundy',
    commanders: 'Bayezid I vs Sigismund of Hungary and John of Nevers',
    result: 'decisive Ottoman victory; the last large-scale crusade was destroyed.',
    wikipedia: 'Battle_of_Nicopolis',
  },
  88: {
    belligerents: 'East Francia vs the Magyars',
    commanders: 'Otto I vs Bulcsú and Lél',
    result: 'decisive German victory that ended the Magyar raids into western Europe.',
    wikipedia: 'Battle_of_Lechfeld',
  },
  89: {
    belligerents: 'Forces of Brian Boru vs Leinster and the Norse of Dublin',
    commanders: 'Brian Boru vs Máel Mórda and Sigtrygg Silkbeard',
    result: 'victory for Brian Boru\'s army, though Brian himself was killed in his tent.',
    wikipedia: 'Battle_of_Clontarf',
  },
  90: {
    belligerents: 'Crusaders of the Third Crusade vs the Ayyubid Sultanate',
    commanders: 'Richard I vs Saladin',
    result: 'Crusader victory; Richard\'s disciplined march along the coast broke Saladin\'s attack.',
    wikipedia: 'Battle_of_Arsuf',
  },
  91: {
    belligerents: 'Kingdom of France vs the Kingdom of England',
    commanders: 'Joan of Arc and Jean de Dunois vs the Earl of Suffolk',
    result: 'French victory; the siege was lifted nine days after Joan\'s arrival and the war turned in France\'s favour.',
    wikipedia: 'Siege_of_Orl%C3%A9ans',
  },
  92: {
    belligerents: 'Serbian-led coalition vs the Ottoman Empire',
    commanders: 'Prince Lazar vs Sultan Murad I',
    result: 'both leaders were killed; the Ottomans held the field and Serbia became a vassal state.',
    wikipedia: 'Battle_of_Kosovo',
  },
  96: {
    belligerents: 'Muslims of Medina vs the Quraysh of Mecca',
    commanders: 'Muhammad vs Abu Jahl',
    result: 'decisive Muslim victory, the first major battle of early Islam.',
    wikipedia: 'Battle_of_Badr',
  },

  // ---- Ottoman & Islamic Empires (continued) ---------------------------
  101: {
    belligerents: 'Ottoman Empire vs the Holy League',
    commanders: 'Hayreddin Barbarossa vs Andrea Doria',
    result: 'decisive Ottoman victory that secured Ottoman naval dominance in the Mediterranean for a generation.',
    wikipedia: 'Battle_of_Preveza',
  },
  102: {
    belligerents: 'Ottoman Empire vs Safavid Iran',
    commanders: 'Selim I vs Shah Ismail I',
    result: 'decisive Ottoman victory; Ottoman firearms defeated the Safavid cavalry and fixed the frontier for centuries.',
    wikipedia: 'Battle_of_Chaldiran',
  },
  103: {
    belligerents: 'Ottoman Empire vs a Crusader coalition led by Hungary and Poland',
    commanders: 'Murad II vs Władysław III and John Hunyadi',
    result: 'decisive Ottoman victory; King Władysław was killed.',
    wikipedia: 'Battle_of_Varna',
  },
  105: {
    belligerents: 'Ottoman Empire vs the Mamluk Sultanate',
    commanders: 'Selim I vs Qansuh al-Ghawri',
    result: 'decisive Ottoman victory; the Mamluk sultan died on the field and Syria fell to the Ottomans.',
    wikipedia: 'Battle_of_Marj_Dabiq',
  },
  106: {
    belligerents: 'Ottoman Empire vs the Mamluk Sultanate',
    commanders: 'Selim I vs Tuman Bay II',
    result: 'decisive Ottoman victory; Egypt became an Ottoman province.',
    wikipedia: 'Battle_of_Ridaniya',
  },
  107: {
    belligerents: 'Ottoman Empire vs the Knights Hospitaller',
    commanders: 'Suleiman the Magnificent vs Philippe Villiers de L\'Isle-Adam',
    result: 'Ottoman victory after six months; the Knights were allowed to leave and later settled on Malta.',
    wikipedia: 'Siege_of_Rhodes_(1522)',
  },
  108: {
    belligerents: 'Umayyad Caliphate vs Husayn ibn Ali and his followers',
    commanders: 'Umar ibn Sa\'d vs Husayn ibn Ali',
    result: 'Umayyad victory; Husayn and his companions were killed, an event commemorated every year at Ashura.',
    wikipedia: 'Battle_of_Karbala',
  },
  109: {
    belligerents: 'Abbasid Revolution vs the Umayyad Caliphate',
    commanders: 'Abdallah ibn Ali vs Marwan II',
    result: 'decisive Abbasid victory that ended the Umayyad Caliphate.',
    wikipedia: 'Battle_of_the_Zab',
  },
  113: {
    belligerents: 'Ottoman Empire vs the Habsburg Monarchy and Transylvania',
    commanders: 'Mehmed III vs Archduke Maximilian and Sigismund Báthory',
    result: 'Ottoman victory after the Christian army broke ranks to loot the Ottoman camp.',
    wikipedia: 'Battle_of_Mez%C5%91keresztes',
  },
  114: {
    belligerents: 'Russian Empire vs the Ottoman Empire',
    commanders: 'Nikolai Yudenich vs Enver Pasha',
    result: 'decisive Russian victory; the Ottoman Third Army was destroyed, largely by cold and exposure.',
    wikipedia: 'Battle_of_Sarikamish',
  },
  115: {
    belligerents: 'Arab Revolt forces with British support vs the Ottoman Empire',
    commanders: 'Auda abu Tayi, Sherif Nasir and T. E. Lawrence vs the Ottoman garrison',
    result: 'Arab victory; the port was taken from the landward side and became the revolt\'s supply base.',
    wikipedia: 'Battle_of_Aqaba',
  },
  116: {
    belligerents: 'Ottoman Empire vs the British Empire',
    commanders: 'Khalil Pasha and Colmar von der Goltz vs Charles Townshend',
    result: 'Ottoman victory; the besieged British garrison surrendered after 147 days.',
    wikipedia: 'Siege_of_Kut',
  },
  117: {
    belligerents: 'Ottoman Empire vs the Tsardom of Russia',
    commanders: 'Baltacı Mehmed Pasha vs Peter the Great',
    result: 'Ottoman victory; the encircled Russian army was allowed to withdraw in return for Azov.',
    wikipedia: 'Pruth_River_Campaign',
  },
  231: {
    belligerents: 'Ottoman Empire vs the Byzantine Empire and Genoese and Venetian volunteers',
    commanders: 'Mehmed II vs Constantine XI Palaiologos',
    result: 'decisive Ottoman victory; the Byzantine Empire ended after more than a thousand years.',
    wikipedia: 'Fall_of_Constantinople',
  },

  // ---- South America (continued) ----------------------------------------
  203: {
    belligerents: 'Spanish conquistadors and Tlaxcalan allies vs the Aztec Empire',
    commanders: 'Hernán Cortés vs Matlatzincatzin',
    result: 'Spanish victory; the retreating Spaniards broke the Aztec army by killing its commander.',
    wikipedia: 'Battle_of_Otumba',
  },
  204: {
    belligerents: 'Spanish conquistadors and native allies vs the Inca forces of Manco Inca',
    commanders: 'Hernando Pizarro vs Manco Inca Yupanqui',
    result: 'Spanish victory; the ten-month siege failed and Manco withdrew to Vilcabamba.',
    wikipedia: 'Siege_of_Cusco',
  },
  210: {
    belligerents: 'Patriots of Peru and Gran Colombia vs the Spanish royalists',
    commanders: 'Simón Bolívar vs José de Canterac',
    result: 'Patriot victory in a cavalry battle fought entirely with lances and sabres, without a shot fired.',
    wikipedia: 'Battle_of_Jun%C3%ADn',
  },
  211: {
    belligerents: 'Patriots of Gran Colombia vs the Spanish royalists',
    commanders: 'Antonio José de Sucre vs Melchor Aymerich',
    result: 'Patriot victory on the slopes of the volcano that secured the independence of Quito.',
    wikipedia: 'Battle_of_Pichincha',
  },
  212: {
    belligerents: 'United Provinces of the Río de la Plata vs the Spanish royalists',
    commanders: 'Manuel Belgrano vs Pío Tristán',
    result: 'Patriot victory won against orders to retreat; it saved north-western Argentina.',
    wikipedia: 'Battle_of_Tucum%C3%A1n',
  },
  213: {
    belligerents: 'Triple Alliance of Brazil, Argentina and Uruguay vs Paraguay',
    commanders: 'Bartolomé Mitre and Manuel Luís Osório vs Francisco Solano López',
    result: 'decisive Allied victory in the bloodiest battle in South American history.',
    wikipedia: 'Battle_of_Tuyut%C3%AD',
  },
  214: {
    belligerents: 'Chilean patriots vs the Spanish royalists',
    commanders: 'Bernardo O\'Higgins vs Mariano Osorio',
    result: 'royalist victory that ended Chile\'s first period of independence.',
    wikipedia: 'Battle_of_Rancagua',
  },
  215: {
    belligerents: 'Peru vs Chile',
    commanders: 'Miguel Grau vs Arturo Prat',
    result: 'Peruvian victory; the Chilean corvette Esmeralda was sunk and Prat killed boarding the Huáscar.',
    wikipedia: 'Battle_of_Iquique',
  },
  216: {
    belligerents: 'Chile vs Peru',
    commanders: 'Galvarino Riveros and Juan José Latorre vs Miguel Grau',
    result: 'decisive Chilean victory; Grau was killed, the Huáscar captured and Chile won control of the sea.',
    wikipedia: 'Battle_of_Angamos',
  },
  217: {
    belligerents: 'Chile vs Peru',
    commanders: 'Pedro Lagos vs Francisco Bolognesi',
    result: 'Chilean victory; the outnumbered Peruvian garrison fought to the end and Bolognesi was killed.',
    wikipedia: 'Battle_of_Arica',
  },
  219: {
    belligerents: 'Empire of Brazil vs Paraguay',
    commanders: 'José Antônio Correia da Câmara vs Francisco Solano López',
    result: 'Brazilian victory; López was killed and the Paraguayan War ended.',
    wikipedia: 'Battle_of_Cerro_Cor%C3%A1',
  },
  220: {
    belligerents: 'Aztec Empire vs the Spanish conquistadors and their Tlaxcalan allies',
    commanders: 'Cuitláhuac vs Hernán Cortés',
    result: 'Aztec victory; the Spaniards were driven from Tenochtitlan with heavy losses on the causeways.',
    wikipedia: 'La_Noche_Triste',
  },
  221: {
    belligerents: 'Argentine Confederation vs an Anglo-French naval squadron',
    commanders: 'Lucio N. Mansilla vs Charles Hotham and François Thomas Tréhouart',
    result: 'the squadron forced the passage, but the costly action helped end the blockade on Argentine terms.',
    wikipedia: 'Battle_of_Vuelta_de_Obligado',
  },
  222: {
    belligerents: 'United Provinces of the Río de la Plata vs the Empire of Brazil',
    commanders: 'Carlos María de Alvear vs the Marquis of Barbacena',
    result: 'Argentine-Uruguayan victory, though it did not decide the war.',
    wikipedia: 'Battle_of_Ituzaing%C3%B3',
  },
  223: {
    belligerents: 'Paraguay vs Bolivia',
    commanders: 'José Félix Estigarribia vs Hans Kundt',
    result: 'Paraguay won the Chaco War and most of the disputed territory by the 1935 armistice.',
    wikipedia: 'Chaco_War',
  },
  224: {
    belligerents: 'United Provinces of the Río de la Plata vs the Spanish royalists',
    commanders: 'José de San Martín vs Antonio Zabala',
    result: 'Patriot victory; the first action of San Martín\'s Mounted Grenadiers.',
    wikipedia: 'Battle_of_San_Lorenzo',
  },
  225: {
    belligerents: 'Spanish royalists vs the Army of the Andes',
    commanders: 'Mariano Osorio vs José de San Martín and Bernardo O\'Higgins',
    result: 'royalist victory in a surprise night attack; San Martín rallied and won at Maipú weeks later.',
    wikipedia: 'Second_Battle_of_Cancha_Rayada',
  },

  // ---- World Wars (continued) -------------------------------------------
  187: {
    belligerents: 'British Empire and France vs Germany',
    commanders: 'Douglas Haig, Herbert Plumer and Hubert Gough vs Crown Prince Rupprecht',
    result: 'the Allies took the ridge after three months of fighting in mud, at enormous cost and for little strategic gain.',
    casualties: 'estimates range widely, but roughly half a million killed, wounded or missing across both sides',
    wikipedia: 'Battle_of_Passchendaele',
  },
  188: {
    belligerents: 'Austria-Hungary and Germany vs Italy',
    commanders: 'Otto von Below vs Luigi Cadorna',
    result: 'decisive Central Powers victory; the Italian army fell back to the Piave and Cadorna was dismissed.',
    casualties: 'about 265,000 Italian soldiers were taken prisoner',
    wikipedia: 'Battle_of_Caporetto',
  },
  193: {
    belligerents: 'United States and Australia vs the Empire of Japan',
    commanders: 'Frank Jack Fletcher vs Shigeyoshi Inoue and Takeo Takagi',
    result: 'tactical Japanese victory but a strategic Allied one; the invasion of Port Moresby was turned back.',
    wikipedia: 'Battle_of_the_Coral_Sea',
  },
  194: {
    belligerents: 'British Commonwealth forces, chiefly Australian, vs Germany and Italy',
    commanders: 'Leslie Morshead vs Erwin Rommel',
    result: 'Allied victory; the port held for 241 days until the siege was lifted.',
    wikipedia: 'Siege_of_Tobruk',
  },
  195: {
    belligerents: 'Allies (United States, Britain, Poland, France, New Zealand, India and others) vs Germany',
    commanders: 'Harold Alexander, Mark Clark and Władysław Anders vs Albert Kesselring and Heinrich von Vietinghoff',
    result: 'Allied victory after four assaults; the Gustav Line was broken and the road to Rome opened.',
    casualties: 'about 55,000 Allied and 20,000 German killed, wounded or missing',
    wikipedia: 'Battle_of_Monte_Cassino',
  },
};

/**
 * Best available external reference for a battle: the exact Wikipedia
 * article when we know it, otherwise a Wikipedia "Go" search for the battle
 * name, which redirects straight to the article when the title matches.
 */
export function wikipediaUrl(battle: Battle, details?: BattleDetails): string {
  if (details?.wikipedia) return `https://en.wikipedia.org/wiki/${details.wikipedia}`;
  const name = battle.name.replace(/\s*\(\d{4}\)\s*$/, '');
  return `https://en.wikipedia.org/w/index.php?title=Special:Search&go=Go&search=${encodeURIComponent(name)}`;
}
