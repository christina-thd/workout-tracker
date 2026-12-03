// The bar at the bottom of a user's top screens: their sports, their year, and settings (which sports they see).
import { $, closest } from '../shared/dom.js';
import { icon } from '../ui/icons.js';

const ITEMS = Object.freeze([
  { id: 'sports', label: 'Sports', icon: 'tennis' },
  { id: 'year', label: 'Year', icon: 'chart' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
]);

/** @param {string} current  the screen shown: 'sports' or 'year' */
export function renderNavBar(current) {
  for (const button of $('navBar').querySelectorAll('[data-nav]')) {
    if (!(button instanceof HTMLElement)) continue;
    const on = button.dataset.nav === current;
    button.classList.toggle('selected', on);
    if (on) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
}

/** @param {{ onSports(): void, onYear(): void, onSettings(): void }} handlers */
export function wireNavBar({ onSports, onYear, onSettings }) {
  $('navBar').innerHTML = ITEMS.map((item) =>
    `<button type="button" data-nav="${item.id}">${icon(item.icon)}<span>${item.label}</span></button>`).join('');
  const actions = { sports: onSports, year: onYear, settings: onSettings };
  $('navBar').addEventListener('click', (e) => {
    const button = closest(e, '[data-nav]');
    if (button) actions[button.dataset.nav]();
  });
}
