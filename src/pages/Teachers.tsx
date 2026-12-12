import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ContentLayout } from '../components/layout/ContentLayout';
import { quizzes } from '../data/quizzes';
import { getBattleById } from '../data/battles';
import { battleImages } from '../data/battleImages';
import { formatYear } from '../utils/battleHelpers';
import { SITE_URL } from '../utils/schema';

export default function Teachers() {
  const [slug, setSlug] = useState(quizzes[0].slug);
  const [copy, setCopy] = useState('');
  const quiz = quizzes.find(q => q.slug === slug)!;
  const path = '/quizzes/' + slug;
  const url = SITE_URL + path;
  return (
    <ContentLayout title="Free history quizzes and printable worksheets for teachers | BattleGuess"
      path="/teachers" canonical={SITE_URL + '/teachers'}
      description="Choose a free classroom history quiz. Share a homework link or print an illustrated worksheet and separate answer key. Students need no account.">
      <div className="print:hidden">
        <h1 className="font-display text-4xl font-bold mb-3">History quizzes for teachers</h1>
        <p className="text-lg leading-relaxed">Run a five-minute starter, set a homework challenge or print a worksheet. Students can play without an account. Check the scenes before class for depictions of conflict.</p>
        <section className="bg-white p-5 sm:p-7 rounded-2xl shadow-sm my-6">
          <label htmlFor="topic" className="block text-xl font-bold mb-3">Choose a lesson topic</label>
          <select id="topic" value={slug} onChange={e => {setSlug(e.target.value); setCopy('');}} className="w-full p-3 border rounded-xl bg-white">
            {quizzes.map(q => <option key={q.slug} value={q.slug}>{q.title} · {q.level}</option>)}
          </select>
          <p className="my-4">{quiz.intro}</p>
          <div className="flex gap-3 flex-wrap">
            <Link to={path} className="px-4 py-3 bg-primary-800 text-white rounded-xl font-semibold">Play {quiz.ids.length} rounds →</Link>
            <button className="p-3 rounded-xl bg-primary-100 text-primary-900 font-semibold" onClick={async () => {
              try { await navigator.clipboard.writeText(url); setCopy('Assignment link copied.'); }
              catch { setCopy('Select and copy the link below.'); }
            }}>Copy homework link</button>
            <button className="p-3 rounded-xl bg-primary-100 text-primary-900 font-semibold" onClick={() => window.print()}>Print worksheet and key</button>
          </div>
          <p role="status" className="mt-3 text-sm">{copy}</p>
          <p className="text-sm break-all select-all text-slate-600">{url}</p>
        </section>
        <h2 className="text-xl font-bold">Five-minute classroom starter</h2>
        <ol className="list-decimal pl-6 my-4 space-y-2">
          <li>Project the first scene. Give pairs a minute to note two clues and one detail they would want to verify.</li>
          <li>Play three rounds together. Let students vote before revealing each answer.</li>
          <li>Use the final minute to compare one illustration with its encyclopedia entry. The scenes are AI illustrations, so students should check their observations against the sources.</li>
        </ol>
        <h2 className="text-xl font-bold">Homework and discussion</h2>
        <p className="my-3">Share the quiz link and ask students to record their score and explain a correction. Scores stay on the results screen and are not automatically sent to you.</p>
        <p className="my-3 font-semibold">{quiz.discussion}</p>
        <h2 className="text-xl font-bold mt-8">Worksheet preview</h2>
      </div>
      <article className="teacher-sheet bg-white rounded-2xl mt-4 p-6 print:p-0">
        <h2 className="font-bold text-2xl">{quiz.title}</h2>
        <p className="my-3">Name _____________________ &nbsp; Date __________</p>
        <p>{quiz.year ? 'Write the year of each event.' : 'Name the battle in each illustration.'} Give one reason for each answer.</p>
        {quiz.ids.map((id, i) => <div className="flex items-center gap-4 py-3 border-b break-inside-avoid" key={id}>
          <img src={battleImages[id]} alt={'Scene ' + (i + 1)} width="100" height="100" />
          <div className="flex-1"><p>{i + 1}. {quiz.year && getBattleById(id)?.name}</p><div className="h-7 border-b border-slate-400"/><div className="h-7 border-b border-slate-400"/></div>
        </div>)}
        <p className="mt-3">{quiz.discussion}</p>
        <p className="text-xs mt-3">BattleGuess · AI-generated illustrations · {url}</p>
        <section className="hidden print:block break-before-page">
          <h2 className="text-xl font-bold">{quiz.title} · Teacher answer key</h2>
          <ol className="list-decimal pl-6">{quiz.ids.map(id => {
            const b = getBattleById(id)!;
            return <li key={id} className="my-3">{b.name} · {formatYear(b.year)} · {b.location}</li>;
          })}</ol>
          <p>{quiz.discussion}</p>
        </section>
      </article>
    </ContentLayout>
  );
}
