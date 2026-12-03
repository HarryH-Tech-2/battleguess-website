import { motion } from 'framer-motion';
import { getDailyBattleIds } from '../../services/firebase';
import { getBattleById } from '../../data/battles';
import { civilizations } from '../../data/civilizations';
import { getDailyNumber, shiftDateKey } from '../../utils/daily';
import { analytics } from '../../utils/analytics';

/**
 * "Come back tomorrow": the eras in tomorrow's daily (no battle names, so no
 * spoilers) plus a one-tap calendar reminder. The daily is deterministic, so
 * tomorrow's battles are known on the device.
 */
export function TomorrowTeaser({ todayKey }: { todayKey: string }) {
  const tomorrowKey = shiftDateKey(todayKey, 1);
  const battles = getDailyBattleIds(tomorrowKey)
    .map(id => getBattleById(id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));
  const eras = [...new Set(battles.map(b => b.civilization))]
    .map(id => civilizations.find(c => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="rounded-xl border border-primary-200 bg-gradient-to-br from-primary-50 to-white px-4 py-3"
    >
      <p className="text-xs font-bold uppercase tracking-wider text-primary-600">
        Tomorrow · Daily #{getDailyNumber(tomorrowKey)}
      </p>
      <p className="mt-1 text-sm text-gray-700">Battles from:</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {eras.map(e => (
          <span key={e.id} className="inline-flex items-center gap-1 rounded-full bg-white border border-primary-200 px-2.5 py-1 text-xs font-medium text-primary-800">
            <span aria-hidden>{e.icon}</span>{e.name}
          </span>
        ))}
      </div>
      <button
        type="button"
        onClick={() => downloadReminder(tomorrowKey)}
        className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:text-primary-900 underline underline-offset-2"
      >
        <span aria-hidden>🔔</span> Add a daily reminder to my calendar
      </button>
    </motion.div>
  );
}

/** A repeating 9am calendar event that links back to the daily. */
function downloadReminder(startKey: string) {
  const day = startKey.replace(/-/g, '');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//BattleGuess//Daily reminder//EN',
    'BEGIN:VEVENT',
    `UID:battleguess-daily-${day}@battleguess.app`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${day}T090000`,
    `DTEND:${day}T091000`,
    'RRULE:FREQ=DAILY',
    'SUMMARY:BattleGuess Daily ⚔️',
    'DESCRIPTION:5 new battles are waiting. Keep your streak alive: https://battleguess.app/?mode=daily',
    'URL:https://battleguess.app/?mode=daily',
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Your BattleGuess daily is ready',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'battleguess-daily.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  analytics.dailyReminderAdded();
}
