// 24×24 line icons in currentColor.

const PATHS = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  dots: '<path d="M6 12h.01M12 12h.01M18 12h.01"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  chevron: '<path d="m7 10 5 5 5-5"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  forward: '<path d="m9 6 6 6-6 6"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/><path d="M7 12.5h2.5l1.5-2.5 2 4 1.5-1.5H17"/>',
  flame: '<path d="M12 21c-3.6 0-6-2.4-6-5.8 0-3.4 2.6-5.2 3.4-8.2.9 1.6 1.4 2.6 1.6 4 1.3-.9 2.2-2.6 2.4-4.5 2.4 2 4.6 5 4.6 8.7 0 3.4-2.4 5.8-6 5.8z"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2a3.4 3.4 0 1 0 0 5.6M8 11h5M8 13.2h5"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4v3h-4z"/>',
  chart: '<path d="M4 20h16"/><path d="M7 16v-5M12 16V6M17 16v-8"/>',
  streak:'<path d="M4 17l5-5 4 4 7-8"/><path d="M15 8h5v5"/>',
  watch: '<rect x="7" y="7" width="10" height="10" rx="3"/><path d="M9 7l.6-3.5h4.8L15 7M9 17l.6 3.5h4.8L15 17M12 10v2.2l1.4 1"/>',
  note: '<path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h4"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M15.5 5.6a3 3 0 0 1 0 5.8M17.5 14.4c1.6.7 2.6 2.3 3 4.6"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
  bandage: '<g transform="rotate(-45 12 12)"><rect x="2" y="8" width="20" height="8" rx="4" fill="currentColor" fill-opacity=".25"/><rect x="8.5" y="8" width="7" height="8" rx="1"/><path d="M10.5 10.5h.01M13.5 10.5h.01M10.5 13.5h.01M13.5 13.5h.01" stroke-width="2.2"/></g>',
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  // sports
  padel: '<g transform="rotate(40 12 12)"><path d="M12 1.8c4.2 0 6.2 2.8 6.2 6.6 0 4-2.8 7.2-6.2 7.2s-6.2-3.2-6.2-7.2c0-3.8 2-6.6 6.2-6.6z" fill="currentColor" fill-opacity=".25"/><path d="M10 15.2 12 18l2-2.8"/><path d="M12 18.6v2.6" stroke-width="3.4"/><path d="M10 6h.01M14 6h.01M8.8 9h.01M12 9h.01M15.2 9h.01M10 12h.01M14 12h.01" stroke-width="2.2"/></g>',
  tennis: '<circle cx="12" cy="12" r="8.5"/><path d="M6 5.8c2.4 3.4 2.4 9 0 12.4M18 5.8c-2.4 3.4-2.4 9 0 12.4"/>',
  basketball: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17M6 6c2.6 3.3 2.6 8.7 0 12M18 6c-2.6 3.3-2.6 8.7 0 12"/>',
  snowboard: '<circle cx="14.6" cy="3.9" r="1.9" fill="currentColor" fill-opacity=".25"/><path d="M13.6 6.6 11.4 11M7.5 7.8l5.4.8 4.6 2.4M11.4 11l2.8 2.4-.8 3.3M11.4 11l-2.6 2.6.2 4"/><path d="M3.5 19.6 20.5 15.4" stroke-width="3"/><path d="M4.5 2.8v2.6M3.4 3.4l2.2 1.4M3.4 4.8l2.2-1.4M20 5.2v2.6M18.9 5.8l2.2 1.4M18.9 7.2l2.2-1.4" stroke-width="1.2"/>',
  barbell: '<rect x="5" y="7" width="4" height="10" rx="1.2"/><rect x="15" y="7" width="4" height="10" rx="1.2"/><path d="M9 12h6M2.5 12H5M19 12h2.5"/>',
  // how a session felt
  smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8 10.2c.6-.8 1.6-.8 2.2 0M13.8 10.2c.6-.8 1.6-.8 2.2 0M8.5 14a4.5 4.5 0 0 0 7 0"/>',
  thumb: '<path d="M7 11v8.5H4.2A1.2 1.2 0 0 1 3 18.3v-6.1A1.2 1.2 0 0 1 4.2 11zm0 0 3.6-6.6a1.9 1.9 0 0 1 3.5 1.3L13.4 9.5h5a2 2 0 0 1 2 2.4l-1.2 5.9a2.2 2.2 0 0 1-2.2 1.7H7"/>',
  battery: '<rect x="3" y="7.5" width="16" height="9" rx="2"/><path d="M21.5 10.5v3M6.2 10.5v3"/>',
  // session options
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  hall: '<path d="M3 20v-8a9 7 0 0 1 18 0v8z" fill="currentColor" fill-opacity=".25"/><path d="M9 20v-5h6v5M2 20h20"/>',
  sun: '<circle cx="12" cy="12" r="4" fill="currentColor" fill-opacity=".25"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  foot: '<path d="M9 3h4v10.5c0 1 .7 1.7 1.6 2l3.6 1.3c1 .4 1.8 1.4 1.8 2.5V21H8.5c-.6 0-1-.4-1-1l.3-4.5c.1-1 .7-2 1.2-2.8z" fill="currentColor" fill-opacity=".25"/><path d="m13 16.4-1 1.6M15.3 17.2l-1 1.6"/>',
  dumbbell: '<g transform="rotate(-45 12 12)"><rect x="4.5" y="8.5" width="4" height="7" rx="1.5"/><rect x="15.5" y="8.5" width="4" height="7" rx="1.5"/><path d="M8.5 12h7"/></g>',
  stretch: '<circle cx="12" cy="4.6" r="1.8"/><path d="m6 3 3 6h6l3-6M9 9l1 5-2 7M15 9l-1 5 2 7M10 14h4"/>',
  offline: '<path d="M3 3l18 18"/><path d="M8.5 16.5a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 4.2-2.6M19 12.9a10 10 0 0 0-2.2-1.6M2 9.3a15 15 0 0 1 4.3-2.8M22 9.3A15 15 0 0 0 10.5 5.1"/><path d="M12 20h.01"/>',
};

export function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${PATHS[name] ?? ''}</svg>`;
}
