/** Dates as described by the linked institution, including ranges for campaigns.
 * A missing entry means the encyclopedia uses the existing year and result.
 */
interface BattleSource {
  date: string;
  summary: string;
  publisher: string;
  url: string;
}

const museum = (path: string) => ['National Army Museum', 'https://www.nam.ac.uk/explore/' + path] as const;
const world = (path: string) => ['World History Encyclopedia', 'https://www.worldhistory.org/' + path + '/'] as const;
const trust = (path: string, revolution = false) => ['American Battlefield Trust', 'https://www.battlefields.org/learn/' + (revolution ? 'revolutionary-war' : 'civil-war') + '/battles/' + path] as const;
const ww2 = (path: string) => ['The National WWII Museum', 'https://www.nationalww2museum.org/war/' + path] as const;
function entry(date: string, summary: string, [publisher, url]: readonly [string, string]): BattleSource {
  return { date, summary, publisher, url };
}

export const battleSources: Partial<Record<number, BattleSource>> = {
  1: entry('18 June 1815', 'At Waterloo in present-day Belgium, Wellington’s allied army and Blücher’s Prussians defeated Napoleon on 18 June 1815. The defeat ended his return to power.', museum('battle-waterloo')),
  2: entry('480 BCE', 'Persian forces under Xerxes captured the pass at Thermopylae in 480 BCE. Leonidas of Sparta died there alongside Greek allies who stayed to defend the pass.', world('Leonidas_I')),
  3: entry('1–3 July 1863', 'At Gettysburg in Pennsylvania, George Meade’s Union army defeated Robert E. Lee’s Confederate army in July 1863, ending Lee’s second invasion of the North.', trust('gettysburg')),
  4: entry('14 October 1066', 'William of Normandy defeated Harold Godwinson at Hastings on 14 October 1066. Harold died in the battle and William became king of England that Christmas.', ['English Heritage', 'https://www.english-heritage.org.uk/visit/places/1066-battle-of-hastings-abbey-and-battlefield/history-and-stories/history']),
  5: entry('August 1942 – 2 February 1943', 'Soviet forces defeated the German Sixth Army at Stalingrad on the Volga. The last German troops in the city surrendered on 2 February 1943, after months of fighting.', ['HISTORY', 'https://www.history.com/this-day-in-history/february-2/battle-of-stalingrad-ends']),
  6: entry('6 June 1944', 'On D-Day, 6 June 1944, Allied troops landed on five beaches in Normandy. They established a foothold in German-occupied France and began the Normandy campaign.', ww2('topics/d-day-and-normandy-campaign')),
  7: entry('25 October 1415', 'Henry V of England defeated a larger French army at Agincourt on 25 October 1415. The victory strengthened his claim to the French crown during the Hundred Years’ War.', world('Battle_of_Agincourt')),
  8: entry('21 October 1805', 'On 21 October 1805, Britain’s Royal Navy defeated the combined French and Spanish fleet off Cape Trafalgar in Spain. Admiral Horatio Nelson died during the battle.', ['Royal Museums Greenwich', 'https://www.rmg.co.uk/stories/maritime-history/battle-trafalgar-background']),
  9: entry('1 July – 18 November 1916', 'British and French armies fought German forces on the Somme in northern France from July to November 1916. The Allies gained ground at enormous cost without achieving a decisive breakthrough.', museum('battle-somme')),
  10: entry('490 BCE', 'Athens and its ally Plataea defeated a Persian expedition at Marathon in 490 BCE. The victory stopped the Persian advance on Athens that year.', world('marathon')),
  11: entry('4–7 June 1942', 'The United States defeated Japan near Midway Atoll in June 1942. Japan lost four aircraft carriers, a major shift in the balance of power in the Pacific.', ww2('articles/battle-midway')),
  12: entry('2 December 1805', 'Napoleon defeated the Russian and Austrian armies at Austerlitz in present-day Czechia on 2 December 1805. Austria made peace with France later that month.', ['HISTORY', 'https://www.history.com/videos/the-battle-of-austerlitz']),
  14: entry('216 BCE', 'Hannibal defeated a much larger Roman army at Cannae in southern Italy in 216 BCE. Rome continued the Second Punic War despite its losses.', world('Battle_of_Cannae')),
  16: entry('19 September and 7 October 1777', 'Two battles near Saratoga in New York led to the surrender of John Burgoyne’s British army in October 1777. The American victory helped secure a French alliance.', trust('saratoga', true)),
  18: entry('202 BCE', 'Scipio’s Roman army and its Numidian allies defeated Hannibal at Zama in North Africa in 202 BCE. Carthage agreed to peace the following year.', world('article/292/the-battle-of-zama---the-beginning-of-roman-conque')),
  19: entry('732 CE', 'Charles Martel’s Franks defeated an Umayyad army between Tours and Poitiers in 732. Historians disagree over how much the victory changed the course of European history.', world('article/1809/the-legacy-of-charles-martel--the-battle-of-tours')),
  20: entry('9 CE', 'In 9 CE, a coalition led by Arminius destroyed three Roman legions in the Teutoburg Forest. The defeat checked Roman expansion east of the Rhine.', world('article/1010/battle-of-teutoburg-forest')),
  21: entry('26 August 1346', 'Edward III of England defeated Philip VI of France at Crécy on 26 August 1346. The English army then moved north to besiege Calais.', world('article/1510/battle-of-crecy')),
  22: entry('28 September – 19 October 1781', 'British forces under Cornwallis surrendered to American and French forces at Yorktown, Virginia, on 19 October 1781. The siege ended the last major land campaign of the American Revolution.', trust('yorktown', true)),
  23: entry('1915–1916', 'Allied forces failed to gain control of the Dardanelles during the Gallipoli campaign. Ottoman resistance forced the Allies to evacuate the peninsula by January 1916.', museum('gallipoli')),
  27: entry('480 BCE', 'A Greek fleet defeated the Persian navy in the waters off Salamis in 480 BCE, shortly after the Persians occupied Athens.', world('Battle_of_Salamis')),
  28: entry('52 BCE', 'Julius Caesar defeated the Gallic coalition at Alesia in 52 BCE. The surrender of Vercingetorix ended the largest organised revolt against Caesar in Gaul.', world('article/1734/battle-of-alesia')),
  29: entry('17 June 1775', 'British troops took the heights on the Charlestown peninsula at the Battle of Bunker Hill in June 1775. Their heavy losses showed the cost of overcoming colonial resistance.', trust('bunker-hill', true)),
  42: entry('1 October 331 BCE', 'Alexander the Great defeated Darius III at Gaugamela in 331 BCE. The victory opened the way to Babylon and other centres of the Persian Empire.', world('Battle_of_Gaugamela')),
  44: entry('2 September 31 BCE', 'Octavian’s fleet defeated Mark Antony and Cleopatra near Actium in 31 BCE. The outcome cleared the way for Octavian to rule the Roman world.', world('Battle_of_Actium')),
  59: entry('48 BCE', 'Julius Caesar defeated Pompey at Pharsalus in Greece in 48 BCE. Pompey fled to Egypt, where he was killed soon afterwards.', world('article/697/the-battle-of-pharsalus')),
  74: entry('23–24 June 1314', 'Robert the Bruce defeated Edward II’s army near Stirling at Bannockburn in June 1314. The victory strengthened Robert’s position as king of Scots.', ['National Trust for Scotland', 'https://www.nts.org.uk/visit/places/bannockburn/robert-the-bruce']),
  75: entry('6 April – 29 May 1453', 'Ottoman forces under Mehmed II captured Constantinople on 29 May 1453 after a siege of nearly two months. The city’s fall ended the Byzantine Empire.', world('article/1180/1453-the-fall-of-constantinople')),
  91: entry('October 1428 – May 1429', 'French forces relieved the English siege of Orléans in May 1429, shortly after Joan of Arc entered the city. The victory revived the fortunes of the future Charles VII.', world('timeline/Joan_of_Arc')),
  93: entry('25 September 1066', 'Harold Godwinson defeated Harald Hardrada at Stamford Bridge in Yorkshire on 25 September 1066. Less than three weeks later Harold faced William of Normandy at Hastings.', world('Battle_of_Hastings')),
  147: entry('13 August 1704', 'The Duke of Marlborough and Prince Eugene defeated a French and Bavarian army at Blenheim in August 1704, removing the immediate threat to Vienna.', museum('battle-blenheim')),
  148: entry('23 June 1757', 'Robert Clive’s East India Company army defeated the Nawab of Bengal at Plassey in June 1757. The victory greatly increased the company’s political influence in Bengal.', museum('battle-plassey')),
  152: entry('21 June 1813', 'Wellington’s allied army defeated Joseph Bonaparte’s army at Vitoria in June 1813. The defeat brought French rule over much of Spain to an end.', museum('peninsular-war')),
  163: entry('17 September 1862', 'At Antietam in Maryland, Union forces halted Robert E. Lee’s advance in September 1862. Lee withdrew to Virginia after the bloodiest single day of the American Civil War.', trust('antietam')),
  164: entry('6–7 April 1862', 'Union forces under Ulysses S. Grant recovered from a surprise Confederate attack and won the two-day Battle of Shiloh in Tennessee in April 1862.', trust('shiloh')),
  165: entry('18 May – 4 July 1863', 'The Confederate garrison at Vicksburg surrendered to Ulysses S. Grant on 4 July 1863. Its fall helped the Union regain control of the Mississippi River.', trust('vicksburg')),
  167: entry('12–13 April 1861', 'Confederate forces compelled the Union garrison at Fort Sumter in Charleston Harbor to surrender in April 1861. The bombardment marked the beginning of the American Civil War.', trust('fort-sumter')),
  170: entry('26 December 1776', 'George Washington’s army defeated the Hessian garrison at Trenton, New Jersey, on 26 December 1776. The victory restored American morale after a series of defeats.', trust('trenton', true)),
  171: entry('17 January 1781', 'Daniel Morgan defeated Banastre Tarleton at Cowpens in South Carolina in January 1781. The American victory weakened British control of the southern colonies.', trust('cowpens', true)),
  187: entry('31 July – 10 November 1917', 'At the Third Battle of Ypres in Belgium, Allied troops captured Passchendaele in November 1917. Months of fighting brought heavy losses for limited territorial gains.', museum('battle-passchendaele')),
  189: entry('23 October – 4 November 1942', 'The British Eighth Army defeated Axis forces at the Second Battle of El Alamein in Egypt in 1942. The Axis retreat helped turn the North African campaign in the Allies’ favour.', museum('battle-alamein')),
  197: entry('10 July – 31 October 1940', 'During the Battle of Britain in 1940, the Royal Air Force prevented Germany from gaining control of the skies over Britain. Germany postponed its planned invasion.', ['Royal Air Force Museum', 'https://www.rafmuseum.org.uk/our-collection/supporting-research/online-exhibitions/introduction-to-the-phases-of-the-battle-of-britain/']),
  199: entry('26 May – 4 June 1940 (evacuation)', 'At Dunkirk in 1940, Allied forces evacuated more than 300,000 troops from France as the German army closed in. Most of their heavy equipment was left behind.', museum('defeat-west')),
  200: entry('September 1944', 'Allied troops failed to hold the Rhine crossing at Arnhem during Operation Market Garden in September 1944. The Allies could not establish the route into Germany they had intended.', museum('market-garden')),
  13: entry('July–August 1943', 'At Kursk in 1943, Soviet forces stopped a major German offensive. The Red Army then advanced westwards, keeping the initiative on the Eastern Front.', ['HISTORY', 'https://www.history.com/articles/world-war-ii-battles-timeline']),
  26: entry('7 September 1812', 'Napoleon’s army held the field at Borodino in September 1812. The Russian army withdrew, and the French entered Moscow a week later without securing a peace agreement.', ['HISTORY', 'https://www.history.com/this-day-in-history/september-14/napoleon-enters-moscow']),
  48: entry('16th century BCE', 'Ahmose I captured the Hyksos capital at Avaris in the Nile Delta. Its fall helped reunite Egypt under the rulers of the Eighteenth Dynasty. The exact date is uncertain.', world('Second_Intermediate_Period_of_Egypt')),
  50: entry('Around 1500 BCE', 'During his reign at the start of Egypt’s New Kingdom, Thutmose I extended Egyptian control into Nubia. Inscriptions at Tombos record his expedition along the Nile.', ['The Metropolitan Museum of Art', 'https://resources.metmuseum.org/resources/metpublications/pdf/Hatshepsut_From_Queen_to_Pharaoh.pdf#page=68']),
  52: entry('689 BCE', 'The Assyrian king Sennacherib sacked Babylon in 689 BCE after repeated rebellions. His successor Esarhaddon later began rebuilding the city.', world('timeline/sennacherib')),
  54: entry('671 BCE', 'Esarhaddon of Assyria captured Memphis in 671 BCE. The Egyptian ruler Taharqa escaped, and Assyrian control of Egypt remained contested.', world('Esarhaddon')),
  55: entry('Around 2004 BCE', 'The capture of Ur by Elamite forces around 2004 BCE ended the Third Dynasty of Ur. Later Sumerian laments mourned the city’s destruction.', world('article/2884/mesopotamian-city-laments')),
  61: entry('197 BCE', 'Rome defeated Philip V of Macedon at Cynoscephalae in 197 BCE. The victory brought the Second Macedonian War to an end.', world('timeline/macedon')),
  64: entry('168 BCE', 'Rome defeated Perseus of Macedon at Pydna in 168 BCE. The defeat ended the Macedonian monarchy and the Third Macedonian War.', world('timeline/Battle_of_Pydna')),
  145: entry('16–19 October 1813', 'At Leipzig in October 1813, the allied armies of Russia, Prussia, Austria and Sweden defeated Napoleon. The French withdrew west towards the Rhine.', ['HISTORY', 'https://www.history.com/articles/battle-of-leipzig']),
  186: entry('31 May – 1 June 1916', 'The British and German fleets met off Jutland in the North Sea in 1916. Britain lost more ships but retained control of the North Sea, so the two sides judged the outcome differently.', ['HISTORY', 'https://www.history.com/this-day-in-history/may-31/battle-of-jutland']),
  31: entry('Around 1274 BCE', 'Egypt and the Hittites both claimed victory at Kadesh around 1274 BCE. Neither side won a decisive victory, and the two kingdoms later concluded a peace treaty.', world('article/147/the-battle-of-kadesh--the-poem-of-pentaur')),
  97: entry('1258 CE', 'Mongol forces led by Hülegü captured Baghdad in 1258. The sack of the city brought centuries of Abbasid rule in Baghdad to an end.', world('image/11465/mongol-siege-of-baghdad')),
  119: entry('1600', 'Tokugawa Ieyasu defeated the supporters of Toyotomi Hideyoshi’s heir at Sekigahara in 1600. His victory paved the way for the Tokugawa shogunate.', world('timeline/Azuchi-Momoyama_Period')),
  124: entry('1598', 'At Noryang in 1598 a joint Korean and Ming Chinese fleet defeated Japanese forces in the waters off southern Korea. Admiral Yi Sun-sin died during the battle.', ['Academy of Korean Studies', 'https://encykorea.aks.ac.kr/Article/E0012716']),
  131: entry('1619', 'At Sarhu in 1619, Nurhaci’s Later Jin forces defeated a Ming-led coalition that included troops from Korea’s Joseon dynasty.', ['University of Michigan · Asymmetry and Elastic Sovereignty in the Qing Tributary World', 'https://deepblue.lib.umich.edu/bitstream/handle/2027.42/144072/jaymin_1.pdf?sequence=1#page=35']),
  137: entry('506 BCE', 'The state of Wu defeated Chu at Boju in 506 BCE. The victory allowed Wu to enter Ying, the capital of Chu.', world('timeline/china')),
  205: entry('7 August 1819', 'On 7 August 1819, republican troops defeated Spanish royalists at the bridge of Boyacá near Tunja. The victory opened the way to Bogotá.', ['Museo Nacional de Colombia', 'https://www.museonacional.gov.co/noticias/Paginas/Batalla_en_el_puente_de_boyaca.aspx']),
  206: entry('24 June 1821', 'Simón Bolívar’s forces defeated the Spanish royalists at Carabobo on 24 June 1821. The victory secured much of Venezuela’s independence.', ['Ministerio del Poder Popular para la Cultura', 'https://www.mincultura.gob.ve/eventos/batalla-de-carabobo/']),
  209: entry('9 December 1824', 'On 9 December 1824, Antonio José de Sucre’s army defeated the Spanish royalists at Ayacucho in Peru. The victory secured Peruvian independence.', ['Peru’s National Service of Natural Protected Areas', 'https://www.gob.pe/institucion/sernanp/informes-publicaciones/1793229-santuario-historico-de-la-pampa-de-ayacucho']),
};
