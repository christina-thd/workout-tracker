// Insights tab: tips from the person's own sessions (rules in shared/insights.js).
import { $, escapeHtml } from '../shared/dom.js';
import { insights } from '../shared/insights.js';
import { icon } from '../ui/icons.js';

/** @typedef {import('../shared/workouts.js').Session} Session */
/** @typedef {import('../shared/sports.js').Sport} Sport */

/** @param {{ sport: Sport, sessions: Session[], today: string }} view  sessions: all of this sport's */
export function renderInsights({ sport, sessions, today }) {
  const tips = insights({ sport, sessions, today });
  $('insightList').innerHTML = tips.length
    ? `<ul class="insights">${tips.map((t) => `<li class="insight ${t.tone}">
        <span class="insight-icon">${icon(t.icon)}</span>
        <span class="insight-main"><span class="insight-title">${escapeHtml(t.title)}</span>
          <span class="insight-text">${escapeHtml(t.text)}</span></span>
      </li>`).join('')}</ul>`
    : `<p class="empty">No tips yet. They show up as you log more ${escapeHtml(sport.name.toLowerCase())} sessions.</p>`;
}
