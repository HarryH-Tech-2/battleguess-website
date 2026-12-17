import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ContentLayout } from '../components/layout/ContentLayout';
import { LocaleLink } from '../components/ui/LocaleLink';
import { GuestAvatar } from '../components/ui/GuestAvatar';
import { SignUpCTA } from '../components/auth/SignUpCTA';
import { useAuth } from '../contexts/AuthContext';
import { getDailyDateKey } from '../services/firebase';
import {
  fetchLeaderboard,
  migrateLocalStats,
  submitDailyResult,
  type LeaderboardPeriod,
  type PeriodLeaderboard,
  type RankedEntry,
} from '../services/dailyApi';
import type { DailyDayRecord } from '../hooks/useDailyChallenge';
import { EMPTY_STREAK, type StreakData } from '../utils/daily';
import { SITE_URL } from '../utils/schema';

const PERIODS: LeaderboardPeriod[] = ['day', 'week', 'all'];

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Someone who played today and then signs up on this page expects to see
 * their name, so attach the result saved in this browser to the account. The
 * game page does the same for sign-ins that happen there.
 */
async function attachTodaysResult(token: string, dateKey: string): Promise<void> {
  await migrateLocalStats(token, readStored<StreakData>('battleguess-daily-streak', EMPTY_STREAK)).catch(() => undefined);
  const record = readStored<Record<string, DailyDayRecord>>('battleguess-daily-completed', {})[dateKey];
  if (!record) return;
  await submitDailyResult({ dateKey, score: record.score, correct: record.correct, marks: record.marks }, token)
    .catch(() => undefined);
}

function Row({ entry, period }: { entry: RankedEntry; period: LeaderboardPeriod }) {
  const { t, i18n } = useTranslation();
  const outOf = entry.days * 5;
  const name = entry.isGuest ? t('leaderboard.guest') : entry.name;
  return (
    <tr className={entry.isYou ? 'bg-primary-50' : undefined}>
      <td className={`py-2.5 pl-3 pr-1 text-center font-bold tabular-nums sm:pl-4 ${entry.rank <= 3 ? 'text-amber-600' : 'text-gray-500'}`}>
        {entry.rank}
      </td>
      <th scope="row" className="w-full max-w-0 px-2 py-2.5 text-left font-normal">
        <span className="flex items-center gap-2.5">
          {entry.avatarUrl ? (
            <img src={entry.avatarUrl} alt="" className="h-8 w-8 shrink-0 rounded-full" referrerPolicy="no-referrer" />
          ) : entry.isGuest ? (
            <GuestAvatar className="h-8 w-8" />
          ) : (
            <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700">
              {name.charAt(0).toUpperCase()}
            </span>
          )}
          <span className={`truncate ${entry.isYou ? 'font-bold text-primary-800' : entry.isGuest ? 'text-gray-500' : 'text-gray-800'}`}>
            {name}
            {entry.isYou && <span className="ml-1 text-xs font-medium text-primary-600">({t('leaderboard.you')})</span>}
          </span>
        </span>
      </th>
      {period !== 'day' && <td className="px-2 py-2.5 text-right tabular-nums text-gray-600">{entry.days}</td>}
      <td className="hidden px-2 py-2.5 text-right tabular-nums text-gray-600 sm:table-cell">{entry.correct}/{outOf}</td>
      <td className="py-2.5 pl-2 pr-3 text-right font-semibold tabular-nums text-gray-900 sm:pr-4">
        {entry.score.toLocaleString(i18n.language)}
      </td>
    </tr>
  );
}

function Board({ board }: { board: PeriodLeaderboard }) {
  const { t } = useTranslation();
  if (board.entries.length === 0) {
    return <p className="px-4 py-10 text-center text-gray-600">{t('leaderboard.empty')}</p>;
  }
  return (
    <table className="w-full text-sm">
      <thead className="border-b border-gray-200 bg-gray-50 text-xs text-gray-600">
        <tr>
          <th scope="col" className="py-2.5 pl-3 pr-1 font-semibold sm:pl-4">{t('leaderboard.rank')}</th>
          <th scope="col" className="px-2 py-2.5 text-left font-semibold">{t('leaderboard.player')}</th>
          {board.period !== 'day' && <th scope="col" className="px-2 py-2.5 text-right font-semibold">{t('leaderboard.days')}</th>}
          <th scope="col" className="hidden whitespace-nowrap px-2 py-2.5 text-right font-semibold sm:table-cell">{t('leaderboard.correct')}</th>
          <th scope="col" className="py-2.5 pl-2 pr-3 text-right font-semibold sm:pr-4">{t('leaderboard.points')}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {board.entries.map((entry, i) => <Row key={i} entry={entry} period={board.period} />)}
      </tbody>
      {board.you && (
        <tbody className="border-t-4 border-double border-gray-300">
          <Row entry={board.you} period={board.period} />
        </tbody>
      )}
    </table>
  );
}

function Leaderboard() {
  const { t } = useTranslation();
  const { token, isAuthenticated } = useAuth();
  const [period, setPeriod] = useState<LeaderboardPeriod>('week');
  const [attempt, setAttempt] = useState(0);
  // Results are stored with the request they answer; anything else on screen
  // is stale, which is what "loading" means here.
  const [result, setResult] = useState<{ key: string; board: PeriodLeaderboard | null } | null>(null);
  const attachedToken = useRef(token);

  const requestKey = `${period}|${attempt}|${token ?? ''}`;
  const current = result?.key === requestKey ? result : null;

  useEffect(() => {
    // The prerender has no API; keep the loading state in the static HTML
    // rather than an error message.
    if (navigator.webdriver) return;
    let cancelled = false;
    (async () => {
      const dateKey = getDailyDateKey();
      try {
        if (token && attachedToken.current !== token) {
          await attachTodaysResult(token, dateKey);
          attachedToken.current = token;
        }
        const board = await fetchLeaderboard(period, dateKey, token);
        if (!cancelled) setResult({ key: requestKey, board });
      } catch {
        if (!cancelled) setResult({ key: requestKey, board: null });
      }
    })();
    return () => { cancelled = true; };
  }, [period, token, requestKey]);

  return (
    <ContentLayout
      title={t('leaderboard.metaTitle')}
      description={t('leaderboard.metaDesc')}
      canonical={`${SITE_URL}/leaderboard`}
      path="/leaderboard"
    >
      <h1 className="font-display text-3xl font-bold text-slate-800 sm:text-4xl">{t('leaderboard.title')}</h1>
      <p className="mb-6 mt-2 text-slate-600">{t('leaderboard.intro')}</p>

      <div role="group" aria-label={t('leaderboard.periods')} className="mb-4 grid grid-cols-3 gap-1 rounded-xl border border-gray-200 bg-white p-1">
        {PERIODS.map(p => (
          <button
            key={p}
            type="button"
            aria-pressed={p === period}
            onClick={() => setPeriod(p)}
            className={`rounded-lg px-2 py-2.5 text-sm font-semibold transition-colors ${
              p === period ? 'bg-primary-700 text-white' : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            {t(`leaderboard.${p}`)}
          </button>
        ))}
      </div>

      <div className="min-h-40 overflow-hidden rounded-xl border border-gray-200 bg-white" aria-busy={!current}>
        {!current ? (
          <p role="status" className="px-4 py-10 text-center text-gray-600">{t('leaderboard.loading')}</p>
        ) : current.board ? (
          <Board board={current.board} />
        ) : (
          <div role="alert" className="space-y-3 px-4 py-10 text-center text-gray-600">
            <p>{t('leaderboard.error')}</p>
            <button
              type="button"
              onClick={() => setAttempt(a => a + 1)}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
            >
              {t('leaderboard.retry')}
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 text-center">
        <LocaleLink to="/?mode=daily" className="inline-block rounded-lg bg-primary-700 px-6 py-3 font-semibold text-white hover:bg-primary-800">
          {t('leaderboard.play')}
        </LocaleLink>
      </div>

      {!isAuthenticated && (
        <div className="mt-8 rounded-xl border border-gray-200 bg-white">
          <SignUpCTA
            placement="leaderboard"
            title={t('leaderboard.signUpTitle')}
            message={t('leaderboard.signUpText')}
            ctaLabel={t('leaderboard.signUp')}
          />
        </div>
      )}

      <section className="mt-10">
        <h2 className="mb-3 font-display text-2xl font-bold text-slate-800">{t('leaderboard.howTitle')}</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-slate-700">
          <li>{t('leaderboard.how1')}</li>
          <li>{t('leaderboard.how2')}</li>
          <li>{t('leaderboard.how3')}</li>
          <li>{t('leaderboard.how4')}</li>
        </ul>
      </section>
    </ContentLayout>
  );
}

export default Leaderboard;
