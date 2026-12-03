// The app's own symbols for sports, feelings and session options: an icon in its color. A sport keeps its color
// everywhere (its symbol, the Year overview's chart); the five series colors are checked as neighbours in SPORTS
// order, as the chart stacks them.
import { escapeHtml } from '../shared/dom.js';
import { icon } from './icons.js';

/** Each symbol's color, a CSS token. */
const TONES = Object.freeze({
  padel: '--series-1',
  tennis: '--series-5', // yellow, like the ball
  basketball: '--series-2', // orange
  snowboard: '--series-4',
  barbell: '--series-3',
  smile: '--feel-chill',
  thumb: '--feel-good',
  flame: '--feel-intense',
  battery: '--feel-exhausting',
  trophy: '--series-5',
  target: '--series-1',
  hall: '--muted',
  sun: '--series-5',
  foot: '--series-4',
  dumbbell: '--series-4',
  stretch: '--series-4',
  bandage: '--series-loss',
});

/** A symbol's color, for charts and the like. */
export const toneOf = (name) => `var(${TONES[name] ?? '--muted'})`;

/**
 * @param {string} name  an icon (icons.js)
 * @param {string} [label]  for screen readers; omit when adjacent text already says it
 */
export function symbol(name, label = '') {
  const said = label ? ` role="img" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"` : '';
  return `<span class="symbol" style="--tone:${toneOf(name)}"${said}>${icon(name)}</span>`;
}

/** @param {{ icon: string }} sport */
export const sportIcon = (sport) => symbol(sport.icon);
