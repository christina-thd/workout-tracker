// A saved session at a glance, before choosing to edit it.
import { escapeHtml } from '../shared/dom.js';
import { dayLabel, daysOff, duration, money } from '../shared/format.js';
import { fieldShows, parseScore, partnerField, resultField, scoreField, tracks } from '../shared/sports.js';
import { feelOf, INJURY_EMOJI, ZONES } from '../shared/workouts.js';
import { emoji, sportIcon } from '../ui/emoji.js';
import { sessionTitle } from './session-list.js';

/** @typedef {import('../shared/workouts.js').Session} Session */
/** @typedef {import('../shared/sports.js').Sport} Sport */
/** @typedef {import('../shared/sports.js').Field} Field */

const withEmoji = (option) => `${option.emoji ? emoji(option.emoji) : ''}${escapeHtml(option.label)}`;

/** The field's value as HTML, or '' when it has none. */
function fieldValue(field, details) {
  const value = details[field.key];
  if (value == null || value === '' || (Array.isArray(value) && !value.length)) return '';
  if (field.kind === 'choice') {
    const option = field.options.find((o) => o.id === value);
    return option ? withEmoji(option) : '';
  }
  if (field.kind === 'pick') return escapeHtml([value].flat().join(' & '));
  return '';
}

function scoreHtml(sets) {
  return `<div class="view-score">${sets.map(([a, b, ta, tb]) =>
    `<span class="view-set"><b>${a}–${b}</b>${ta != null ? `<small>${ta}–${tb}</small>` : ''}</span>`).join('')}</div>`;
}

/**
 * @param {{ sport: Sport, session: Session, today: string, currency: string }} view
 */
export function sessionViewHtml({ sport, session, today, currency }) {
  const { details } = session;
  const result = resultField(sport);
  const outcome = result && fieldShows(result, details) ? result.options.find((o) => o.id === details[result.key]) : null;
  const score = scoreField(sport);
  const sets = score && fieldShows(score, details) ? parseScore(details[score.key], score.maxSets) : null;

  // the title already says the session type and the partner
  const titled = new Set([sport.fields[0]?.kind === 'choice' ? sport.fields[0] : null, partnerField(sport)]);
  const rows = sport.fields
    .filter((f) => f.kind !== 'score' && f !== result && !titled.has(f) && fieldShows(f, details))
    .map((f) => [f.label, fieldValue(f, details)]);
  if (session.feel && tracks(sport, 'feel')) rows.unshift(['Felt', withEmoji(feelOf(session.feel))]);
  if (session.injury) {
    const label = session.injuryDays ? `${session.injury} · ${daysOff(session.injuryDays)}` : session.injury;
    rows.unshift(['Injury', withEmoji({ emoji: INJURY_EMOJI, label })]);
  }
  if (session.cost != null) rows.push(['Cost', escapeHtml(money(session.cost, currency))]);
  if (session.avgHr != null) rows.push(['Avg heart rate', `${session.avgHr} bpm`]);
  if (session.maxHr != null) rows.push(['Max heart rate', `${session.maxHr} bpm`]);
  if (session.calories != null) rows.push(['Calories', `${session.calories} kcal`]);
  const zones = ZONES.filter((z) => session.zones?.[z.id]);
  const shown = rows.filter(([, value]) => value);

  const when = [dayLabel(session.date, today), session.minutes != null && duration(session.minutes)].filter(Boolean).join(' · ');
  return `<div class="view-head">
      <span class="row-emoji">${sportIcon(sport)}</span>
      <span class="view-heading"><span class="view-title">${escapeHtml(sessionTitle(sport, session))}</span>
        <span class="view-when">${escapeHtml(when)}</span></span>
      ${outcome ? `<span class="result ${outcome.id}">${escapeHtml(outcome.label)}</span>` : ''}
    </div>
    ${sets ? scoreHtml(sets) : ''}
    ${shown.length ? `<dl class="view-list">${shown.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${value}</dd></div>`).join('')}</dl>` : ''}
    ${zones.length ? `<div class="view-zones" role="group" aria-label="Heart-rate zones">${zones.map((z) =>
    `<span class="view-zone"><small>${escapeHtml(z.label)}</small><b>${duration(session.zones[z.id])}</b></span>`).join('')}</div>` : ''}
    ${session.note ? `<p class="view-note">${escapeHtml(session.note)}</p>` : ''}`;
}
