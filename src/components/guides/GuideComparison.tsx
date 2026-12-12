import { Link } from 'react-router-dom';
import { comparisons } from '../../data/guideComparisons';
import { getBattleById } from '../../data/battles';
import { getBattleSlug } from '../../utils/battleHelpers';
import { battleSources } from '../../data/battleSources';

const names: Record<string, [string, string]> = {
  1: ['Waterloo', 'Waterloo'], 3: ['Gettysburg', 'Gettysburg'], 4: ['Hastings', 'Hastings'],
  5: ['Stalingrad', 'Stalingrado'], 6: ['Débarquement', 'Día D'], 10: ['Marathon', 'Maratón'],
  11: ['Midway', 'Midway'], 12: ['Austerlitz', 'Austerlitz'], 13: ['Koursk', 'Kursk'],
  14: ['Cannes', 'Cannas'], 16: ['Saratoga', 'Saratoga'], 18: ['Zama', 'Zama'], 19: ['Poitiers', 'Tours'],
  42: ['Gaugamèles', 'Gaugamela'], 59: ['Pharsale', 'Farsalia'], 61: ['Cynoscéphales', 'Cinoscéfalas'],
  64: ['Pydna', 'Pidna'], 75: ['Constantinople', 'Constantinopla'], 189: ['El Alamein', 'El Alamein'],
  197: ['Bataille d’Angleterre', 'Batalla de Inglaterra'], Moscow: ['Moscou', 'Moscú'],
};

export function GuideComparison({ slug, language = 'en' }: { slug: string; language?: string }) {
  const edition = language === 'fr' ? 1 : language === 'es' ? 2 : 0;
  const data = comparisons[slug];
  if (!data) return null;
  return <section className="rounded-2xl bg-white p-4 sm:p-6 shadow-sm my-7">
    <h2 className="text-xl font-semibold mb-3">{edition ? ['', 'Les dates clés', 'Fechas clave'][edition] : data.titles[0]}</h2>
    <table className="w-full text-sm text-left">
      <thead className="text-primary-800"><tr>
        <th scope="col" className="py-2">{['Battle', 'Bataille', 'Batalla'][edition]}</th>
        <th scope="col" className="py-2">{['What changed', 'Conséquence', 'Consecuencia'][edition]}</th>
      </tr></thead>
      <tbody>{data.rows.map(([id, description]) => {
        const b = typeof id === 'number' ? getBattleById(id) : undefined;
        const name = edition ? names[id][edition - 1] : b?.name ?? 'Moscow';
        const year = !b ? '1941–42' : b.id === 5 ? '1942–43' : b.year < 0
          ? Math.abs(b.year) + [' BCE', ' av. J.-C.', ' a. C.'][edition] : b.year;
        return <tr key={id} className="border-t align-top">
          <th scope="row" className="py-3 pr-3 w-2/5 font-medium">
            {b ? <Link to={'/battles/' + getBattleSlug(b)} className="text-primary-800 underline">{name}</Link> : name}
            <span className="block text-slate-500 mt-1">{year}</span>
          </th>
          <td className="py-3">{description[edition]}</td>
        </tr>;
      })}</tbody>
    </table>
    {!!edition && <p className="mt-2 text-xs text-slate-500">{edition === 1 ? 'Les liens ouvrent les fiches en anglais.' : 'Los enlaces abren las fichas en inglés.'}</p>}
    <details className="mt-3 text-sm"><summary className="cursor-pointer text-primary-800 font-semibold">{['Sources by battle', 'Sources par bataille', 'Fuentes por batalla'][edition]}</summary>
      {data.rows.map(([id]) => {
        const source = typeof id === 'number' && battleSources[id];
        if (id === 'Moscow') return <a key={id} className="block py-1 underline" href="https://www.history.com/articles/world-war-ii-battles-timeline">{edition ? names[id][edition - 1] : id} · HISTORY</a>;
        return source && <a className="block py-1 underline" key={id} href={source.url}>{edition ? names[id][edition - 1] : getBattleById(Number(id))?.name} · {source.publisher}</a>;
      })}
    </details>
  </section>;
}
