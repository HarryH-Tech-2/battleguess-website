import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getBattleById } from '../../data/battles';
import { battleDetails } from '../../data/battleDetails';
import { battleSources } from '../../data/battleSources';
import { battleImages } from '../../data/battleImages';
import { quizzes, type Quiz } from '../../data/quizzes';
import { analytics } from '../../utils/analytics';
import { getBattleSlug, formatYear } from '../../utils/battleHelpers';
import { BattleImage } from './BattleImage';

function shuffle<T>(items: T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function round(quiz: Quiz, index: number) {
  const id = quiz.ids[index];
  return { index, options: shuffle([id, ...shuffle(quiz.ids.filter(n => n !== id)).slice(0, 2)]) };
}

const primary = 'inline-flex items-center justify-center rounded-xl px-5 py-3 font-bold bg-brass-300 text-primary-950 hover:bg-brass-200 transition-colors';

export function ArticleQuiz({ quiz, embedded = false }: { quiz: Quiz; embedded?: boolean }) {
  const [current, setCurrent] = useState<ReturnType<typeof round>>();
  const [answers, setAnswers] = useState<number[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const total = quiz.ids.length;
  const index = current?.index ?? 0;
  const battle = getBattleById(quiz.ids[index])!;
  const details = battleDetails[battle.id];
  const summary = battleSources[battle.id]?.summary;
  const choice = answers[index];
  const score = answers.filter((answer, i) => quiz.ids[i] === answer).length;
  const finished = !current && answers.length === total;
  const standalone = quizzes.some(q => q.slug === quiz.slug);
  const focus = () => requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  function start() {
    setAnswers([]);
    setCurrent(round(quiz, 0));
    analytics.quizStart(quiz.slug, embedded ? 'guide' : 'quiz');
    focus();
  }
  function answer(id: number) {
    if (choice) return;
    setAnswers([...answers, id]);
    if (index + 1 === total) analytics.quizComplete(quiz.slug, score + Number(id === battle.id), total);
  }

  return (
    <section id="play" aria-label={quiz.title} className="my-7 scroll-mt-24 rounded-3xl bg-gradient-to-br from-primary-950 to-primary-800 text-white p-5 sm:p-7 shadow-lg">
      <div className={finished ? '' : 'grid gap-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center'}>
        {!finished && <div className={`w-full mx-auto ${current ? 'max-w-[15rem] sm:max-w-none' : 'max-w-[10rem] sm:max-w-[13rem]'}`}>
          <BattleImage key={battle.id} activeBattleId={battle.id} imageUrl={battleImages[battle.id]} isLoading={false} />
        </div>}
        <div className="min-w-0">
          <div className="text-brass-200 uppercase text-xs tracking-widest font-bold mb-2">
            {current ? `Round ${index + 1} of ${total} · ${score} correct` : `${quiz.level} · ${total} questions`}
          </div>
          <h2 ref={heading} tabIndex={-1} className="text-2xl font-display font-semibold leading-tight mb-3 outline-none">
            {finished ? `You scored ${score} out of ${total}` : current ? (quiz.year ? `When was ${battle.name}?` : 'Which battle is this?') : embedded ? quiz.title : 'Ready to play?'}
          </h2>
          {!current && !finished && <>
            <p className="text-white/85 leading-relaxed mb-4">{embedded ? quiz.intro : 'Choose one of three answers. Enlarge a scene to inspect the details. No timer or sign-up.'}</p>
            <button type="button" className={primary} onClick={start}>Start quiz →</button>
            {embedded && standalone && <Link className="inline-block ml-4 text-sm underline underline-offset-4" to={'/quizzes/' + quiz.slug}>Full quiz page</Link>}
          </>}
          {current && <div className="space-y-2">
            {current.options.map(id => {
              const b = getBattleById(id)!;
              const style = choice && id === battle.id ? 'bg-emerald-100 text-emerald-950' : choice === id ? 'bg-rose-100 text-rose-950' : 'bg-white/10 enabled:hover:bg-white/20';
              return <button type="button" className={`w-full px-4 py-3 rounded-xl text-left font-semibold ${style}`} key={id} onClick={() => answer(id)} disabled={!!choice}>
                {choice && id === battle.id ? '✓ ' : choice === id ? '✕ ' : ''}{quiz.year ? formatYear(b.year) : b.name}
              </button>;
            })}
            <div role="status">{choice && <p className="text-sm leading-relaxed py-2">
              <strong>{choice === battle.id ? 'Correct!' : 'The answer was'} {battle.name} ({formatYear(battle.year)}).</strong>{' '}
              {quiz.slug === 'military-history-quiz' && details?.commanders && <>{details.commanders}. </>}
              {summary ?? (details && details.result.charAt(0).toUpperCase() + details.result.slice(1))}
            </p>}</div>
            {choice && <button type="button" className={primary} onClick={() => {
              setCurrent(index + 1 === total ? undefined : round(quiz, index + 1));
              focus();
            }}>{index + 1 === total ? 'See results' : 'Next question'} →</button>}
          </div>}
          {finished && <>
            <ul className="mb-4 space-y-1">{quiz.ids.map((id, i) => {
              const b = getBattleById(id)!;
              return <li key={id}>{answers[i] === id ? '✓' : '✕'} <Link to={'/battles/' + getBattleSlug(b)} className="underline">{b.name} · {formatYear(b.year)}</Link></li>;
            })}</ul>
            <button className={primary} onClick={start}>Try again</button>
            <Link to="/?mode=classic" className="ml-4 underline">Play Classic</Link>
          </>}
        </div>
      </div>
    </section>
  );
}
