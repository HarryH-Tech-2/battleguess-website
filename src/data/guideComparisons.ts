// The translated guides are short editions. The first two fields identify the
// event and the year. Each edition supplies its own text and headings.
type Text = [string, string, string];
interface Comparison {
  titles: Text;
  introductions: Text;
  rows: [number | string, Text][];
  takeaway: Text;
}

export const comparisons: Record<string, Comparison> = {
  'greatest-military-commanders-of-all-time': {
    titles: ['Five commanders and their defining battles', 'Cinq grands chefs militaires et leurs batailles', 'Cinco grandes generales y sus batallas'],
    introductions: [
      'Compare the consequences of five victories from the ranking.',
      'Alexandre, Hannibal, César, Napoléon et Wellington ont remporté des victoires célèbres. Pour comparer leurs parcours, il faut distinguer le résultat immédiat de la bataille et son effet sur la guerre.',
      'Alejandro, Aníbal, César, Napoleón y Wellington lograron victorias célebres. Para comparar sus trayectorias conviene distinguir entre el resultado de una batalla y sus efectos sobre toda la guerra.',
    ],
    rows: [
      [42, ['Alexander opened the way to Babylon.', 'Alexandre le Grand a vaincu Darius III et ouvert la route de Babylone.', 'Alejandro Magno derrotó a Darío III y abrió el camino a Babilonia.']],
      [14, ['Hannibal won, but Rome stayed in the war.', 'Hannibal a infligé une lourde défaite à Rome. Les Romains ont pourtant poursuivi la guerre.', 'Aníbal infligió una grave derrota a Roma, que siguió en guerra.']],
      [59, ['Caesar defeated Pompey in the Roman civil war.', 'Jules César a battu Pompée, son rival dans la guerre civile romaine.', 'Julio César venció a Pompeyo, su rival en la guerra civil romana.']],
      [12, ['Napoleon forced Austria to seek peace.', 'Napoléon a vaincu les armées russe et autrichienne. L’Autriche a ensuite signé la paix.', 'Napoleón venció a los ejércitos ruso y austríaco. Austria firmó la paz poco después.']],
      [1, ['Wellington and Blücher ended Napoleon’s return to power.', 'Wellington et Blücher ont mis fin au retour au pouvoir de Napoléon.', 'Wellington y Blücher pusieron fin al regreso de Napoleón al poder.']],
    ],
    takeaway: [
      'Which victories lasted?',
      'Une victoire peut être spectaculaire sans être décisive. Malgré Cannes, Hannibal a finalement perdu la deuxième guerre punique. À Waterloo, en revanche, Napoléon a perdu le pouvoir en quelques jours.',
      'Una victoria espectacular puede tener efectos limitados. Pese a Cannas, Aníbal acabó perdiendo la segunda guerra púnica. Tras Waterloo, en cambio, Napoleón perdió el poder en pocos días.',
    ],
  },
  '10-most-decisive-battles-in-history': {
    titles: ['Ten decisive battles at a glance', 'Dix batailles qui ont changé l’histoire', 'Diez batallas que cambiaron la historia'],
    introductions: [
      'Follow the political changes that make these ten encounters stand out.',
      'De Marathon à Stalingrad, certaines batailles ont provoqué la chute d’un empire, d’autres ont permis de conclure une alliance. Voici dix exemples dans l’ordre chronologique.',
      'Desde Maratón hasta Stalingrado, unas batallas provocaron la caída de imperios y otras facilitaron alianzas. Estos diez ejemplos siguen el orden cronológico.',
    ],
    rows: [
      [10, ['Athens survived a Persian invasion.', 'Athènes a repoussé une invasion perse.', 'Atenas rechazó una invasión persa.']],
      [42, ['Alexander gained access to the Persian heartland.', 'Alexandre a pu avancer vers le cœur de l’Empire perse.', 'Alejandro pudo avanzar hacia el centro del Imperio persa.']],
      [18, ['Rome prevailed in the Second Punic War.', 'Rome a remporté la deuxième guerre punique.', 'Roma ganó la segunda guerra púnica.']],
      [19, ['Charles Martel consolidated his power.', 'Charles Martel a renforcé son autorité chez les Francs.', 'Carlos Martel reforzó su autoridad entre los francos.']],
      [4, ['William won the English crown.', 'Guillaume de Normandie est devenu roi d’Angleterre.', 'Guillermo de Normandía se convirtió en rey de Inglaterra.']],
      [75, ['The Byzantine Empire fell.', 'La prise de Constantinople par les Ottomans a marqué la fin de l’Empire byzantin.', 'La conquista otomana de Constantinopla puso fin al Imperio bizantino.']],
      [16, ['France allied with the United States.', 'La victoire américaine a favorisé une alliance avec la France.', 'La victoria estadounidense facilitó la alianza con Francia.']],
      [1, ['Napoleon’s Hundred Days ended.', 'La défaite de Napoléon a mis fin aux Cent-Jours.', 'La derrota de Napoleón puso fin a los Cien Días.']],
      [11, ['Japan lost four aircraft carriers.', 'Le Japon a perdu quatre porte-avions dans le Pacifique.', 'Japón perdió cuatro portaaviones en el Pacífico.']],
      [5, ['Germany lost its Sixth Army.', 'La sixième armée allemande a capitulé sur la Volga.', 'El sexto ejército alemán se rindió junto al Volga.']],
    ],
    takeaway: [
      'Which outcome had the longest consequences?',
      'Le poids historique d’une bataille dépend aussi de ses suites. Comparez la disparition immédiate de l’Empire byzantin en 1453 avec les conséquences diplomatiques plus progressives de Saratoga.',
      'El impacto depende también de lo que ocurrió después. Compara el fin inmediato del Imperio bizantino en 1453 con las consecuencias diplomáticas más graduales de Saratoga.',
    ],
  },
  'world-war-ii-turning-points': {
    titles: ['Seven turning points in chronological order', 'Sept tournants de la Seconde Guerre mondiale', 'Siete momentos decisivos de la Segunda Guerra Mundial'],
    introductions: [
      'The balance shifted at different times in Europe, North Africa and the Pacific.',
      'Entre 1940 et 1944, les Alliés ont repris l’initiative à des moments différents selon les fronts. Ces sept étapes permettent de suivre la guerre en Europe, en Afrique du Nord et dans le Pacifique.',
      'Entre 1940 y 1944 los Aliados recuperaron la iniciativa en distintos momentos en cada frente. Estos siete episodios permiten seguir la guerra en Europa, el norte de África y el Pacífico.',
    ],
    rows: [
      [197, ['Germany postponed its invasion plans.', 'L’Allemagne a reporté son projet d’invasion du Royaume-Uni.', 'Alemania aplazó sus planes de invadir el Reino Unido.']],
      ['Moscow', ['The German advance on Moscow stalled.', 'Les forces soviétiques ont arrêté l’avancée allemande vers Moscou.', 'Las fuerzas soviéticas frenaron el avance alemán hacia Moscú.']],
      [11, ['Japan lost four carriers in the Pacific.', 'Le Japon a perdu quatre porte-avions dans le Pacifique.', 'Japón perdió cuatro portaaviones en el Pacífico.']],
      [189, ['Axis forces retreated from Egypt.', 'Les forces de l’Axe ont dû se retirer d’Égypte.', 'Las fuerzas del Eje se retiraron de Egipto.']],
      [5, ['The German Sixth Army surrendered.', 'La sixième armée allemande a capitulé sur la Volga.', 'El sexto ejército alemán se rindió junto al Volga.']],
      [13, ['The Soviet Union regained the initiative.', 'L’Union soviétique a repris l’initiative sur le front de l’Est.', 'La Unión Soviética recuperó la iniciativa en el frente oriental.']],
      [6, ['The Allies established a foothold in France.', 'Les Alliés ont établi une tête de pont en Normandie.', 'Los Aliados establecieron una cabeza de playa en Normandía.']],
    ],
    takeaway: [
      'Why did these changes happen at different times?',
      'À Midway, le rapport de force a changé en mer. À Stalingrad, la perte d’une armée entière a bouleversé la campagne terrestre. Le débarquement de 1944 a ensuite ouvert un nouveau front en France.',
      'En Midway cambió el equilibrio naval. En Stalingrado, la pérdida de un ejército entero alteró la campaña terrestre. El desembarco de 1944 abrió después un nuevo frente en Francia.',
    ],
  },
  'ancient-rome-vs-ancient-greece-military-comparison': {
    titles: ['Rome and the Greek world in four battles', 'Rome et la Grèce antique en quatre batailles', 'Roma y la antigua Grecia en cuatro batallas'],
    introductions: [
      'The Greek city-states and the Macedonian kingdom had different armies. These encounters put the comparison in context.',
      'Les cités grecques avaient des armées différentes de celles des rois de Macédoine. Pour comprendre la montée en puissance de Rome, il faut distinguer les victoires grecques contre les Perses des guerres entre Rome et la Macédoine.',
      'Las ciudades griegas tenían ejércitos distintos a los de los reyes macedonios. Para entender el ascenso de Roma hay que distinguir las victorias griegas sobre Persia de las guerras entre Roma y Macedonia.',
    ],
    rows: [
      [10, ['Athens and Plataea defeated Persia.', 'Athènes et Platées ont repoussé les Perses.', 'Atenas y Platea vencieron a los persas.']],
      [42, ['Alexander defeated Darius III.', 'Alexandre de Macédoine a battu Darius III.', 'Alejandro de Macedonia venció a Darío III.']],
      [61, ['Rome defeated Philip V of Macedon.', 'Rome a vaincu Philippe V de Macédoine.', 'Roma derrotó a Filipo V de Macedonia.']],
      [64, ['The Macedonian monarchy fell.', 'La victoire romaine a mis fin à la monarchie macédonienne.', 'La victoria romana puso fin a la monarquía macedonia.']],
    ],
    takeaway: [
      'How did the political landscape change?',
      'À Pydna en 168 av. J.-C., Rome a vaincu Persée, le dernier roi de Macédoine. Cette victoire a renforcé la domination romaine en Méditerranée orientale. La culture grecque a continué à influencer Rome.',
      'En Pidna, en el año 168 a. C., Roma derrotó a Perseo, el último rey de Macedonia. La victoria consolidó el poder romano en el Mediterráneo oriental. La cultura griega siguió influyendo en Roma.',
    ],
  },
};
