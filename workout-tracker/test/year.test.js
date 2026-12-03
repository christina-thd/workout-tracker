import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sportOf } from '../public/js/shared/sports.js';
import { yearsOf, yearSummary } from '../public/js/shared/year.js';

/** @typedef {import('../public/js/shared/workouts.js').Session} Session */

const TODAY = '2026-11-11';
const sports = [sportOf('padel'), sportOf('workout')];

let n = 0;
/**
 * @param {string} sport
 * @param {string} date
 * @param {Partial<Session>} [extra]
 * @returns {Session}
 */
const session = (sport, date, extra = {}) => ({
  id: String(++n), personId: 'p', sport, date, minutes: sport === 'workout' ? null : 60, feel: 'good', cost: null,
  avgHr: null, maxHr: null, calories: null, zones: null, injury: '', injuryDays: null, note: '', details: {},
  createdAt: n, updatedAt: n, ...extra,
});

test('years: those with a session, newest first, always this one', () => {
  assert.deepEqual(yearsOf([session('padel', '2024-05-01'), session('padel', '2026-01-02')], TODAY), [2026, 2024]);
  assert.deepEqual(yearsOf([], TODAY), [2026]);
});

test('a year: totals, months by sport and highlights, for the sports the person has on', () => {
  const sessions = [
    session('padel', '2026-03-03', { cost: 10, details: { type: 'match', result: 'win' } }),
    session('padel', '2026-03-10', { minutes: 120, details: { type: 'match', result: 'loss' } }),
    session('padel', '2026-03-17', { injury: 'Knee', injuryDays: 5 }),
    session('workout', '2026-03-20'),
    session('workout', '2026-06-01', { minutes: 45 }),
    session('padel', '2025-12-30'), // last year
    session('padel', '2026-12-01'), // after today
    session('tennis', '2026-04-01'), // a sport they don't have on
  ];
  const purchases = [{ id: 'g', personId: 'p', sport: 'padel', date: '2026-02-01', item: 'Racket', category: 'racket', cost: 90,
    note: '', createdAt: 0, updatedAt: 0 }];
  const year = yearSummary({ sports, sessions, purchases, year: 2026, today: TODAY });

  assert.equal(year.count, 5);
  assert.deepEqual(year.sports.map((s) => s.id), ['padel', 'workout']);
  assert.deepEqual([year.minutes, year.timedCount, year.spent], [285, 4, 100]);
  assert.deepEqual(year.months[2], { month: 2, total: 4, bySport: [3, 1] });
  assert.equal(year.busiest?.month, 2);
  assert.deepEqual(year.matches, { won: 1, played: 2 });
  assert.deepEqual(year.injuries, { count: 1, daysOff: 5 });
  assert.deepEqual(year.weeks, { active: 4, total: 46, bestStreak: 3 });
});

test('a year without sessions has no highlights', () => {
  const year = yearSummary({ sports, sessions: [], purchases: [], year: 2026, today: TODAY });
  assert.deepEqual([year.count, year.busiest], [0, null]);
});
