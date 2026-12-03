// "Year overview": one person's year across all their sports. Pure, so testable without a page.
import { resultField } from './sports.js';
import { dayNumber, weekStart } from './stats.js';

/** @typedef {import('./workouts.js').Session} Session */
/** @typedef {import('./workouts.js').Purchase} Purchase */
/** @typedef {import('./sports.js').Sport} Sport */

const yearOf = (day) => Number(day.slice(0, 4));

/**
 * The years with a session, newest first; always includes this year.
 * @param {{ date: string }[]} sessions
 * @param {string} today
 */
export function yearsOf(sessions, today) {
  const years = new Set([yearOf(today), ...sessions.filter((s) => s.date <= today).map((s) => yearOf(s.date))]);
  return [...years].sort((a, b) => b - a);
}

/** Weeks of the year that have started by `today` (all of them for a past year), and the longest run of active ones. */
function weeks(dated, year, today) {
  const first = weekStart(dayNumber(`${year}-01-01`));
  const last = weekStart(dayNumber(yearOf(today) === year ? today : `${year}-12-31`));
  const active = new Set(dated.map((s) => weekStart(dayNumber(s.date))));
  let best = 0;
  let run = 0;
  for (let week = first; week <= last; week += 7) {
    run = active.has(week) ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return { active: active.size, total: (last - first) / 7 + 1, bestStreak: best };
}

/**
 * Totals, sessions per month by sport, and highlights for one year.
 * @param {{ sports: readonly Sport[], sessions: Session[], purchases: Purchase[], year: number, today: string }} data
 *   sports: the person's (only their sessions of these count); sessions, purchases: theirs, any year
 */
export function yearSummary({ sports, sessions, purchases, year, today }) {
  const ids = new Set(sports.map((s) => s.id));
  const inYear = (x) => ids.has(x.sport) && yearOf(x.date) === year && x.date <= today;
  const done = sessions.filter(inYear);
  const bought = purchases.filter(inYear);
  const timed = done.filter((s) => s.minutes != null);
  const minutes = timed.reduce((sum, s) => sum + s.minutes, 0);
  const played = sports.filter((sport) => done.some((s) => s.sport === sport.id));

  // sessions per month, a count per sport
  const months = Array.from({ length: 12 }, (_, m) => {
    const month = done.filter((s) => Number(s.date.slice(5, 7)) === m + 1);
    return { month: m, total: month.length, bySport: played.map((sport) => month.filter((s) => s.sport === sport.id).length) };
  });
  const busiest = months.reduce((best, m) => (m.total > best.total ? m : best), months[0]);

  // matches won, over the sports that keep a result
  let won = 0;
  let matches = 0;
  for (const s of done) {
    const result = resultField(sports.find((sport) => sport.id === s.sport));
    const outcome = result ? s.details[result.key] : null;
    if (outcome !== 'win' && outcome !== 'loss' && outcome !== 'draw') continue;
    matches += 1;
    if (outcome === 'win') won += 1;
  }

  const hurt = done.filter((s) => s.injury);
  return {
    count: done.length,
    sports: played,
    minutes,
    timedCount: timed.length,
    spent: Math.round((done.reduce((sum, s) => sum + (s.cost ?? 0), 0) + bought.reduce((sum, p) => sum + p.cost, 0)) * 100) / 100,
    weeks: weeks(done, year, today),
    months,
    busiest: busiest.total ? busiest : null,
    matches: { won, played: matches },
    injuries: { count: hurt.length, daysOff: hurt.reduce((sum, s) => sum + (s.injuryDays ?? 0), 0) },
  };
}
