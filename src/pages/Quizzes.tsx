import { Link, useParams } from 'react-router-dom';
import { ContentLayout } from '../components/layout/ContentLayout';
import { ArticleQuiz } from '../components/game/ArticleQuiz';
import { quizzes } from '../data/quizzes';
import { getBattleById } from '../data/battles';
import { battleImages } from '../data/battleImages';
import { getGuideBySlug } from '../data/guides';
import { getBattleSlug, formatYear } from '../utils/battleHelpers';
import { SITE_URL } from '../utils/schema';
import NotFound from './NotFound';

export default function Quizzes() {
  const { slug } = useParams();
  const quiz = quizzes.find(q => q.slug === slug);
  if (slug && !quiz) return <NotFound />;
  const title = quiz?.title ?? 'History quizzes by topic';
  const description = quiz?.intro ?? 'Play free picture quizzes on Rome, medieval Europe, the Napoleonic Wars, the American Civil War and WWII. Pick a topic and test yourself with animated battle scenes.';
  const path = quiz ? '/quizzes/' + quiz.slug : '/quizzes';
  const guide = quiz && getGuideBySlug(quiz.guide);
  return (
    <ContentLayout title={title + ' | BattleGuess'} canonical={SITE_URL + path} path={path} description={description}
      jsonLd={quiz ? {
        '@context': 'https://schema.org', '@type': 'LearningResource', name: title, description,
        url: SITE_URL + path, learningResourceType: 'Quiz', isAccessibleForFree: true, inLanguage: 'en',
        educationalUse: 'Practice', image: SITE_URL + battleImages[quiz.ids[0]],
      } : undefined}>
      {quiz && <Link to="/quizzes" className="text-primary-700 font-semibold">← All quizzes</Link>}
      <h1 className="font-display text-4xl text-slate-900 font-bold mt-4 mb-3">{title}</h1>
      <p className="text-lg text-slate-700">{description}</p>
      {quiz && <>
        <ArticleQuiz key={quiz.slug} quiz={quiz} />
        <section className="bg-white rounded-2xl shadow-sm p-6 mb-7">
          <h2 className="text-xl font-bold mb-2">After the quiz</h2>
          <p className="mb-4">{quiz.discussion}</p>
          <details>
            <summary className="cursor-pointer font-semibold text-primary-800">Review the battles and dates</summary>
            <ul className="space-y-3 mt-4">{quiz.ids.map(id => {
              const b = getBattleById(id)!;
              return <li key={id}><Link className="font-semibold text-primary-800 hover:underline" to={'/battles/' + getBattleSlug(b)}>{b.name}</Link> · {formatYear(b.year)} · {b.location}</li>;
            })}</ul>
          </details>
          {guide && <Link to={'/guides/' + guide.slug} className="block mt-4 underline text-primary-800">{guide.title} →</Link>}
        </section>
      </>}
      <p className="my-5"><Link className="font-semibold text-primary-800 underline" to="/teachers">Teaching a class? Get printable activities and assignment links.</Link></p>
      <h2 className="text-2xl font-bold mb-4">{quiz ? 'Try another topic' : 'Choose a quiz'}</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        {quizzes.filter(q => q !== quiz).map(q =>
          <Link key={q.slug} to={'/quizzes/' + q.slug} className="flex gap-4 rounded-2xl overflow-hidden items-center p-3 bg-white shadow-sm hover:shadow-md group">
            <img src={battleImages[q.ids[0]]} alt="" width="92" height="92" loading="lazy" className="rounded-xl w-20 h-20" />
            <div><h3 className="font-bold text-lg leading-tight group-hover:text-primary-700">{q.title}</h3>
              <p className="text-sm text-slate-600 mt-1">{q.ids.length} questions · {q.level}</p></div>
          </Link>)}
      </div>
    </ContentLayout>
  );
}
