import { useParams, Link } from 'react-router-dom';
import { ContentLayout } from '../components/layout/ContentLayout';
import { comparisons } from '../data/guideComparisons';
import { translatedGuides } from '../data/localizedRoutes';
import { GuideComparison } from '../components/guides/GuideComparison';
import { SITE_URL } from '../utils/schema';

export default function TranslatedGuides() {
  const {lang, slug} = useParams();
  const fr = lang === 'fr';
  const edition = fr ? 1 : 2;
  const data = slug ? comparisons[slug] : undefined;
  const path = '/guides' + (data ? '/' + slug : '');
  const heading = fr ? 'Guides d’histoire militaire' : 'Guías de historia militar';
  const title = data?.titles[edition] ?? heading;
  const description = data?.introductions[edition] ?? (fr
    ? 'Explorez quatre guides chronologiques sur les batailles décisives, les grands chefs militaires, la Grèce et Rome et la Seconde Guerre mondiale.'
    : 'Explora cuatro guías sobre batallas decisivas, grandes generales, Grecia y Roma y la Segunda Guerra Mundial.');
  return <ContentLayout title={title + ' | BattleGuess'} path={path} canonical={SITE_URL + path} description={description} pageName={title}>
    <h1 className="text-3xl font-bold mb-4">{title}</h1>
    <p className="text-lg">{description}</p>
    {data && slug && <>
      <GuideComparison slug={slug} language={lang} />
      <p className="leading-relaxed">{data.takeaway[edition]}</p>
      <div className="flex items-center gap-4 flex-wrap my-6">
        <Link className="rounded-xl py-3 px-5 bg-primary-800 text-white" to={'/' + lang + '?mode=classic'}>{fr ? 'Jouer en mode classique' : 'Jugar en modo clásico'}</Link>
        <Link className="underline" to={path}>{fr ? 'Guide complet en anglais' : 'Guía completa en inglés'}</Link>
      </div>
      <h2 className="text-2xl font-bold">{heading}</h2>
    </>}
    <div className="grid sm:grid-cols-2 gap-4 mt-5">{translatedGuides.filter(key => key !== slug).map(key =>
      <Link key={key} className="rounded-xl p-5 bg-white text-primary-800 font-bold hover:underline" to={'/' + lang + '/guides/' + key}>{comparisons[key].titles[edition]} →</Link>)}</div>
  </ContentLayout>;
}
