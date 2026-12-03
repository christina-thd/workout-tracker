// Sessions tab: sessions by month, newest first.
import { $, escapeHtml } from '../shared/dom.js';
import { dayLabel, duration, plural } from '../shared/format.js';
import { fieldShows, parseScore, partnerField, resultField, scoreField, tracks } from '../shared/sports.js';
import { byNewest } from '../shared/stats.js';
import { feelOf, INJURY_ICON } from '../shared/workouts.js';
import { sportIcon, symbol } from '../ui/symbols.js';
import { groupByMonth } from './rows.js';

/** @typedef {import('../shared/workouts.js').Session} Session */
/** @typedef {import('../shared/sports.js').Sport} Sport */

function optionOf(sport, session, key) {
  const field = sport.fields.find((f) => f.key === key);
  return field?.kind === 'choice' ? field.options.find((o) => o.id === session.details[key]) ?? null : null;
}

/** e.g. "Match w/ Alex"; falls back to the sport name. */
export function sessionTitle(sport, session) {
  const first = sport.fields[0];
  const type = first?.kind === 'choice' ? optionOf(sport, session, first.key) : null;
  const name = type ? type.label : sport.name;
  const partner = partnerField(sport);
  const teammate = partner && fieldShows(partner, session.details) ? session.details[partner.key] : null;
  return teammate ? `${name} w/ ${teammate}` : name;
}

/** How it felt; for a sport that doesn't track that, its first choice (a workout's focus), else the sport. */
function rowIcon(sport, s) {
  if (s.feel) {
    const feel = feelOf(s.feel);
    return `<span class="row-symbol" title="${escapeHtml(feel.label)}">${symbol(feel.icon, feel.label)}</span>`;
  }
  const first = sport.fields[0];
  const option = first?.kind === 'choice' ? optionOf(sport, s, first.key) : null;
  return `<span class="row-symbol">${option?.icon ? symbol(option.icon, option.label) : sportIcon(sport)}</span>`;
}

/** Kept short: the day and the score; the rest is a tap away. */
function sessionRow(sport, s, today) {
  const result = resultField(sport);
  const score = scoreField(sport);
  const meta = [`<span>${escapeHtml(dayLabel(s.date, today))}</span>`];
  const sets = score ? parseScore(s.details[score.key], score.maxSets) : null;
  if (sets) meta.push(`<span class="score">${sets.map(([a, b, ta, tb]) => `<span>${a}–${b}${ta != null ? `<small>(${ta}–${tb})</small>` : ''}</span>`).join('')}</span>`);
  // with no one to name in the title (snowboard), the place says which day it was
  if (!partnerField(sport) && s.details.venue) meta.push(`<span>${escapeHtml(String(s.details.venue))}</span>`);
  if (s.injury) meta.push(`<span title="${escapeHtml(s.injury)}">${symbol(INJURY_ICON, 'Injury')}</span>`);
  const outcome = result ? s.details[result.key] : null;
  const label = outcome ? optionOf(sport, s, result.key)?.label : null;
  return `<li><button type="button" class="row" data-session="${s.id}">
    ${rowIcon(sport, s)}
    <span class="row-main"><span class="row-title">${escapeHtml(sessionTitle(sport, s))}</span><span class="row-meta">${meta.join('')}</span></span>
    <span class="row-side">${s.minutes != null ? `<span class="row-value">${duration(s.minutes)}</span>` : ''}${label ? `<span class="result ${outcome}">${escapeHtml(label)}</span>` : ''}</span>
  </button></li>`;
}

/** @param {{ sport: Sport, sessions: Session[], today: string }} view */
export function renderSessions({ sport, sessions, today }) {
  const list = [...sessions].sort(byNewest);
  $('sessionList').innerHTML = list.length
    ? groupByMonth(list, {
      summary: (month) => `<span>${plural(month.length, 'session')}${tracks(sport, 'time') ? ` · ${duration(month.reduce((t, s) => t + (s.minutes ?? 0), 0))}` : ''}</span>`,
      html: (s) => sessionRow(sport, s, today),
    })
    : `<p class="empty">Log your first ${escapeHtml(sport.name.toLowerCase())} session with the + button.</p>`;
}
