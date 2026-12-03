import assert from 'node:assert/strict';
import { test } from 'node:test';
import { insights } from '../public/js/shared/insights.js';
import { hasInsights, sportOf } from '../public/js/shared/sports.js';

/** @typedef {import('../public/js/shared/workouts.js').Session} Session */

const TODAY = '2026-11-11'; // a Wednesday
const padel = sportOf('padel');

let n = 0;
/**
 * @param {string} date
 * @param {Partial<Session>} [extra]
 * @returns {Session}
 */
const session = (date, extra = {}) => ({
  id: String(++n), personId: 'p', sport: 'padel', date, minutes: 60, feel: 'good', cost: null, avgHr: null, maxHr: null,
  calories: null, zones: null, injury: '', injuryDays: null, note: '', details: { type: 'training' }, createdAt: n,
  updatedAt: n, ...extra,
});

/** A match on a day of October, won or lost. */
const match = (day, result, details = {}) =>
  session(`2026-10-${String(day).padStart(2, '0')}`, { details: { type: 'match', result, ...details } });

/** n days before TODAY. */
const ago = (days) => new Date(Date.UTC(2026, 10, 11 - days)).toISOString().slice(0, 10);

const ids = (sessions) => insights({ sport: padel, sessions, today: TODAY }).map((i) => i.id);
const find = (sessions, id) => insights({ sport: padel, sessions, today: TODAY }).find((i) => i.id === id);

test('best partner: needs 5 matches with each, and win rates 20 points apart', () => {
  const games = [
    ...['win', 'win', 'win', 'win', 'loss'].map((r, i) => match(i + 1, r, { partner: 'Jo' })),
    ...['win', 'win', 'loss', 'loss', 'loss'].map((r, i) => match(i + 10, r, { partner: 'Nick' })),
  ];
  assert.deepEqual(find(games, 'partner'), {
    id: 'partner', tone: 'good', icon: 'users',
    title: 'Jo is your best partner', text: 'You win 80% with Jo and 40% with Nick.',
  });
  assert.equal(find(games.slice(0, -1), 'partner'), undefined); // only 4 with Nick
});

test('where you win: the court, surface or club that is clearly better', () => {
  const games = [
    ...['win', 'win', 'win', 'win', 'loss'].map((r, i) => match(i + 1, r, { court: 'indoor' })),
    ...['win', 'loss', 'loss', 'loss', 'loss'].map((r, i) => match(i + 10, r, { court: 'outdoor' })),
  ];
  assert.deepEqual(find(games, 'where'), {
    id: 'where', tone: 'good', icon: 'trophy',
    title: 'Best court: Indoor', text: 'You win 80% there and 20% at Outdoor.',
  });
});

test('rest: the last 3 sessions were hard, and recent', () => {
  const hard = [ago(1), ago(3), ago(5)].map((d) => session(d, { feel: 'exhausting' }));
  assert.ok(ids(hard).includes('rest'));
  assert.ok(!ids([...hard, session(TODAY, { feel: 'good' })]).includes('rest'));
  assert.ok(!ids([ago(20), ago(22), ago(24)].map((d) => session(d, { feel: 'intense' }))).includes('rest'));
});

test('injuries: two in 30 days, noting when they followed longer sessions', () => {
  const usual = [ago(2), ago(4), ago(6), ago(8)].map((d) => session(d));
  const hurt = [session(ago(3), { minutes: 150, injury: 'Knee' }), session(ago(9), { minutes: 150, injury: 'Ankle' })];
  assert.equal(find([...usual, ...hurt], 'injuries')?.text, 'They came after longer sessions than usual. Shorter ones may help.');
  assert.equal(find([...usual, hurt[0]], 'injuries'), undefined);
});

test('streak: shown when this week has no session yet', () => {
  const weeks = [ago(3), ago(10), ago(17)].map((d) => session(d)); // Sunday and the two before
  assert.equal(find(weeks, 'streak')?.text, '3 weeks in a row. Play this week to make it 4.');
  assert.equal(find([...weeks, session(ago(2))], 'streak'), undefined); // played on Monday
});

test('play time: a change of a third or more against the 30 days before', () => {
  const before = [ago(35), ago(40), ago(45)].map((d) => session(d));
  const recent = [ago(1), ago(5), ago(9), ago(13), ago(17), ago(21)].map((d) => session(d));
  assert.deepEqual(find([...before, ...recent], 'play'), {
    id: 'play', tone: 'habit', icon: 'clock', title: 'More play lately', text: '6h in the last 30 days, 3h in the 30 before.',
  });
  assert.equal(find([...before, ...recent.slice(0, 3)], 'play'), undefined);
});

test('zones: almost all easy, or mostly hard, over 3+ recent sessions', () => {
  const easy = [ago(1), ago(5), ago(9)].map((d) => session(d, { zones: { light: 30, intensive: 20, aerobic: 5 } }));
  assert.equal(find(easy, 'zones')?.title, 'Mostly easy zones');
  const hard = easy.map((s) => ({ ...s, zones: { aerobic: 20, anaerobic: 20, vo2max: 10 } }));
  assert.equal(find(hard, 'zones')?.title, 'Lots of hard effort');
  assert.equal(find(easy.slice(0, 2), 'zones'), undefined);
});

test('basketball and snowboard have no Insights tab; the others do', () => {
  assert.deepEqual(['padel', 'tennis', 'basketball', 'snowboard', 'workout'].map((id) => hasInsights(sportOf(id))),
    [true, true, false, false, true]);
});

test('nothing to say about a sport with too little data, or a workout', () => {
  assert.deepEqual(ids([session(ago(1))]), []);
  assert.deepEqual(insights({ sport: sportOf('workout'), sessions: [], today: TODAY }), []);
});
