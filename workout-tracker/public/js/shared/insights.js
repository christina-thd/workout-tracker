// Tips worked out from a person's sessions of one sport. Each rule speaks only once there's enough data to back
// it up, so a couple of games never turn into advice. Pure, so testable without a page.
import { fieldShows, hasWatch, needsTime, partnerField, resultField, tracks } from './sports.js';
import { byNewest, dayNumber, partnerRecords, weekStreak, zoneMix } from './stats.js';

/** @typedef {import('./workouts.js').Session} Session */
/** @typedef {import('./sports.js').Sport} Sport */
/** @typedef {import('./sports.js').Field} Field */

/**
 * tone: good (what works), rest (recovery), habit (how often and how hard you play); icon: a name in ui/icons.js
 * @typedef {{ id: string, tone: 'good' | 'rest' | 'habit', icon: string, title: string, text: string }} Insight
 */

/** Matches needed in each group before comparing win rates. */
export const MIN_MATCHES = 5;
/** Win rates must be this far apart to call one better. */
const WIN_GAP = 0.2;
const HARD_FEELS = new Set(['intense', 'exhausting']);

const percent = (ratio) => `${Math.round(ratio * 100)}%`;
const daysAgo = (day, today) => dayNumber(today) - dayNumber(day);
const within = (sessions, today, from, to) =>
  sessions.filter((s) => daysAgo(s.date, today) >= from && daysAgo(s.date, today) < to);

/** Best and worst of the groups with enough matches, if their win rates are clearly apart. */
function clearGap(groups) {
  const enough = groups.filter((g) => g.played >= MIN_MATCHES).sort((a, b) => b.ratio - a.ratio);
  if (enough.length < 2) return null;
  const [best, worst] = [enough[0], enough.at(-1)];
  return best.ratio - worst.ratio >= WIN_GAP ? { best, worst } : null;
}

/** Win rate per value of a field: a choice (court, surface) or a single pick (club). */
function winsBy(sessions, result, field) {
  /** @type {Map<string, { name: string, played: number, win: number, ratio: number }>} */
  const groups = new Map();
  for (const s of sessions) {
    const outcome = s.details[result.key];
    const value = s.details[field.key];
    if (!outcome || typeof value !== 'string' || !fieldShows(field, s.details)) continue;
    const name = field.kind === 'choice' ? field.options.find((o) => o.id === value)?.label ?? value : value;
    const group = groups.get(value.toLowerCase()) ?? { name, played: 0, win: 0, ratio: 0 };
    group.played += 1;
    if (outcome === 'win') group.win += 1;
    group.ratio = group.win / group.played;
    groups.set(value.toLowerCase(), group);
  }
  return [...groups.values()];
}

// ----- the rules, each returning an insight or null -----

/** @returns {Insight | null} */
function bestPartner(sport, sessions) {
  const result = resultField(sport);
  const partner = partnerField(sport);
  if (!result || !partner) return null;
  const gap = clearGap(partnerRecords(sessions, result.key, partner.key));
  if (!gap) return null;
  return {
    id: 'partner', tone: 'good', icon: 'users',
    title: `${gap.best.name} is your best partner`,
    text: `You win ${percent(gap.best.ratio)} with ${gap.best.name} and ${percent(gap.worst.ratio)} with ${gap.worst.name}.`,
  };
}

/**
 * Where you win most: the court, surface or club with the widest clear gap.
 * @returns {Insight | null}
 */
function whereYouWin(sport, sessions) {
  const result = resultField(sport);
  if (!result) return null;
  const fields = sport.fields.filter((f) =>
    (f.kind === 'choice' && f !== result && f !== sport.fields[0]) || (f.kind === 'pick' && f.list === 'clubs'));
  const gaps = fields
    .map((field) => ({ field, gap: clearGap(winsBy(sessions, result, field)) }))
    .filter((g) => g.gap)
    .sort((a, b) => (b.gap.best.ratio - b.gap.worst.ratio) - (a.gap.best.ratio - a.gap.worst.ratio));
  if (!gaps.length) return null;
  const { field, gap } = gaps[0];
  return {
    id: 'where', tone: 'good', icon: 'trophy',
    title: `Best ${field.label.toLowerCase()}: ${gap.best.name}`,
    text: `You win ${percent(gap.best.ratio)} there and ${percent(gap.worst.ratio)} at ${gap.worst.name}.`,
  };
}

/**
 * The last three sessions, all recent, all hard.
 * @returns {Insight | null}
 */
function needsRest(sport, sessions, today) {
  if (!tracks(sport, 'feel')) return null;
  const last = [...sessions].sort(byNewest).slice(0, 3);
  if (last.length < 3 || daysAgo(last[0].date, today) > 14 || !last.every((s) => HARD_FEELS.has(s.feel))) return null;
  return {
    id: 'rest', tone: 'rest', icon: 'moon',
    title: 'Time for an easy one',
    text: 'Your last 3 sessions felt Intense or Exhausting.',
  };
}

/**
 * Two or more injuries in 30 days; noting it when they came after longer sessions than usual.
 * @returns {Insight | null}
 */
function injuries(sport, sessions, today) {
  const hurt = within(sessions, today, 0, 30).filter((s) => s.injury);
  if (hurt.length < 2) return null;
  const average = (list) => list.reduce((sum, s) => sum + (s.minutes ?? 0), 0) / list.length;
  const longer = needsTime(sport) && average(hurt) >= average(sessions) * 1.2;
  return {
    id: 'injuries', tone: 'rest', icon: 'bandage',
    title: `${hurt.length} injuries in the last 30 days`,
    text: longer
      ? 'They came after longer sessions than usual. Shorter ones may help.'
      : 'Warm up well, and give them time to heal.',
  };
}

/**
 * A streak of 2+ weeks that this week hasn't added to yet.
 * @returns {Insight | null}
 */
function streakAtRisk(sessions, today) {
  const daysIntoWeek = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7; // weeks start on Monday
  if (within(sessions, today, 0, daysIntoWeek + 1).length) return null;
  const streak = weekStreak(sessions, today);
  if (streak < 2) return null;
  return {
    id: 'streak', tone: 'habit', icon: 'streak',
    title: 'Keep your streak going',
    text: `${streak} weeks in a row. Play this week to make it ${streak + 1}.`,
  };
}

/**
 * The last 30 days against the 30 before: a change of a third or more.
 * @returns {Insight | null}
 */
function playTime(sport, sessions, today) {
  const timed = needsTime(sport); // optional time may be missing, so count sessions instead
  const amount = (list) => (timed ? list.reduce((sum, s) => sum + (s.minutes ?? 0), 0) : list.length);
  const recent = within(sessions, today, 0, 30);
  const before = within(sessions, today, 30, 60);
  if (before.length < 3) return null;
  const [now, then] = [amount(recent), amount(before)];
  const change = (now - then) / then;
  if (Math.abs(change) < 1 / 3) return null;
  const say = (n) => (timed ? `${Math.round(n / 60)}h` : `${n} ${n === 1 ? 'session' : 'sessions'}`);
  return {
    id: 'play', tone: 'habit', icon: 'clock',
    title: change > 0 ? 'More play lately' : 'Less play lately',
    text: `${say(now)} in the last 30 days, ${say(then)} in the 30 before.`,
  };
}

/**
 * From 3+ recent sessions with zones: almost all easy, or mostly hard.
 * @returns {Insight | null}
 */
function zoneBalance(sport, sessions, today) {
  if (!hasWatch(sport)) return null;
  const mix = zoneMix(within(sessions, today, 0, 90));
  const total = mix.zones.reduce((sum, z) => sum + z.minutes, 0);
  if (mix.sessions < 3 || !total) return null;
  const share = (ids) => mix.zones.filter((z) => ids.includes(z.id)).reduce((sum, z) => sum + z.minutes, 0) / total;
  const easy = share(['light', 'intensive']);
  const hard = share(['anaerobic', 'vo2max']);
  if (easy >= 0.8) {
    return {
      id: 'zones', tone: 'habit', icon: 'heart',
      title: 'Mostly easy zones',
      text: `${percent(easy)} of your time is Light or Intensive. Harder rallies build fitness.`,
    };
  }
  if (hard >= 0.5) {
    return {
      id: 'zones', tone: 'habit', icon: 'heart',
      title: 'Lots of hard effort',
      text: `${percent(hard)} of your time is Anaerobic or VO2 max. Mix in easier sessions to recover.`,
    };
  }
  return null;
}

/**
 * What works first, then recovery, then habits.
 * @param {{ sport: Sport, sessions: Session[], today: string }} data  sessions: this person's, of this sport, all time
 * @returns {Insight[]}
 */
export function insights({ sport, sessions, today }) {
  const past = sessions.filter((s) => s.date <= today);
  return [
    bestPartner(sport, past),
    whereYouWin(sport, past),
    needsRest(sport, past, today),
    injuries(sport, past, today),
    streakAtRisk(past, today),
    playTime(sport, past, today),
    zoneBalance(sport, past, today),
  ].filter(Boolean);
}
