// "Year overview": one person's year across all the sports they have on.
import { $, closest, escapeHtml } from '../shared/dom.js';
import { daysOff, duration, money, plural } from '../shared/format.js';
import { SPORTS, tracks } from '../shared/sports.js';
import { yearsOf, yearSummary } from '../shared/year.js';
import { icon } from '../ui/icons.js';
import { chartCard, chartWidth, columnChart, emptyChart, tile, wireTooltips } from './charts.js';

/** @typedef {import('../shared/workouts.js').Session} Session */
/** @typedef {import('../shared/workouts.js').Purchase} Purchase */
/** @typedef {import('../shared/sports.js').Sport} Sport */

// each sport keeps its color whichever ones are played (fixed by SPORTS order, five series colors)
const sportColor = (sport) => `var(--series-${SPORTS.indexOf(sport) + 1})`;

const monthName = (year, month, style) =>
  new Date(Date.UTC(year, month, 15)).toLocaleDateString(undefined, { month: style, timeZone: 'UTC' });

/** Label and value rows; rows without a value are left out. */
const highlights = (rows) => `<dl class="highlights">${rows.filter(([, value]) => value).map(([label, value]) =>
  `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl>`;

/**
 * @param {{ sports: readonly Sport[], sessions: Session[], purchases: Purchase[], year: number | null, today: string,
 *   currency: string }} view  sports: the ones the person has on; sessions, purchases: theirs; year: null for this one
 * @returns {number} the year shown
 */
export function renderYear({ sports, sessions, purchases, year, today, currency }) {
  const years = yearsOf(sessions.filter((s) => sports.some((sport) => sport.id === s.sport)), today);
  const shown = year != null && years.includes(year) ? year : years[0];
  $('yearBack').innerHTML = `${icon('back')}<span>Year overview</span>`;
  $('yearTabs').hidden = years.length < 2;
  $('yearTabs').innerHTML = years.map((y) =>
    `<button type="button" role="radio" data-year="${y}" class="${y === shown ? 'selected' : ''}" aria-checked="${y === shown}">${y}</button>`).join('');

  const sum = yearSummary({ sports, sessions, purchases, year: shown, today });

  // ----- tiles -----
  const tiles = [tile('Sessions', 'calendar', String(sum.count), sum.sports.length ? plural(sum.sports.length, 'sport') : 'nothing logged')];
  if (sports.some((s) => tracks(s, 'time'))) {
    tiles.push(tile('Time', 'clock', sum.timedCount ? duration(sum.minutes) : '0h',
      sum.timedCount ? `${duration(sum.minutes / sum.timedCount)} a session` : 'no time logged'));
  }
  tiles.push(tile('Active weeks', 'streak', `${sum.weeks.active} of ${sum.weeks.total}`,
    sum.weeks.bestStreak ? `best run ${plural(sum.weeks.bestStreak, 'week')}` : 'play to start one'));
  if (sports.some((s) => tracks(s, 'cost') || s.gear.length > 0)) {
    tiles.push(tile('Spent', 'coin', money(sum.spent, currency), sum.spent ? 'play and gear' : 'nothing logged'));
  }
  $('yearTiles').innerHTML = tiles.join('');

  // ----- sessions by month, stacked by sport -----
  const charts = $('yearCharts');
  const series = sum.sports.map((s) => ({ name: s.name, color: sportColor(s) }));
  const months = chartCard('Sessions by month', String(shown), sum.count
    ? columnChart({
      width: chartWidth(charts),
      series,
      items: sum.months.map((m) => ({
        label: monthName(shown, m.month, 'narrow'),
        values: m.bySport,
        tip: `${monthName(shown, m.month, 'long')} ${shown}\n${m.total
          ? [plural(m.total, 'session'), ...sum.sports.map((s, i) => m.bySport[i] && `${s.name} ${m.bySport[i]}`).filter(Boolean)].join(' · ')
          : 'No sessions'}`,
      })),
      axis: (v) => (Number.isInteger(v) ? String(v) : ''), // whole sessions only
      valueLabel: String,
    })
    : emptyChart(`No sessions in ${shown}.`));

  // ----- highlights -----
  const { matches, injuries } = sum;
  const best = sum.busiest;
  const highlight = sum.count ? chartCard('Highlights', String(shown), highlights([
    ['Busiest month', best && `${monthName(shown, best.month, 'long')} · ${plural(best.total, 'session')}`],
    ['Matches won', matches.played && `${matches.won} of ${matches.played} · ${Math.round((matches.won / matches.played) * 100)}%`],
    ['Injuries', injuries.count && `${injuries.count}${injuries.daysOff ? ` · ${daysOff(injuries.daysOff)}` : ''}`],
  ])) : '';

  charts.innerHTML = months + highlight;
  return shown;
}

/** @param {{ onYear(year: number): void, onBack(): void }} handlers */
export function wireYear({ onYear, onBack }) {
  $('yearTabs').addEventListener('click', (e) => {
    const button = closest(e, '[data-year]');
    if (button) onYear(Number(button.dataset.year));
  });
  $('yearBack').addEventListener('click', onBack);
  wireTooltips($('yearCharts'));
}
