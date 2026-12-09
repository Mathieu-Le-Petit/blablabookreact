// Reading statistics, computed from finish dates and the reading_events
// history (supabase/migrations/0005_reading_stats.sql).

// The site is French and the server runs in UTC: a book finished at
// 00:30 in Paris on 1 January belongs to the new year.
export const STATS_TIME_ZONE = 'Europe/Paris';

export interface ReadingEvent {
  pages: number;
  readAt: string;
}

export interface PeriodValue {
  key: string;
  // Under the column.
  label: string;
  // In the tooltip and the table.
  longLabel: string;
  value: number;
}

const yearMonthFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: STATS_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
});

const shortMonthFormat = new Intl.DateTimeFormat('fr-FR', { month: 'short', timeZone: 'UTC' });
const longMonthFormat = new Intl.DateTimeFormat('fr-FR', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function monthKeyOf(date: string | Date): string {
  const parts = yearMonthFormat.formatToParts(new Date(date));
  const year = parts.find((p) => p.type === 'year')!.value;
  const month = parts.find((p) => p.type === 'month')!.value;
  return `${year}-${month}`;
}

export function yearOf(date: string | Date): number {
  return Number(monthKeyOf(date).slice(0, 4));
}

// French grouping by hand: Node and browsers disagree on whether 1500 takes a
// space, and the chart renders on the server before it hydrates. As in CLDR's
// French rules, four-digit numbers stay whole.
export function formatCount(value: number): string {
  const digits = String(Math.round(Math.abs(value)));
  const grouped = digits.length < 5 ? digits : digits.replace(/\B(?=(\d{3})+$)/g, '\u202F');
  return value < 0 ? `-${grouped}` : grouped;
}

// French uses the singular for 0 and 1.
export function formatPages(value: number): string {
  return `${formatCount(value)} ${value <= 1 ? 'page' : 'pages'}`;
}

export function booksReadPerYear(finishedAts: string[], now: Date): PeriodValue[] {
  if (finishedAts.length === 0) {
    return [];
  }

  const counts = new Map<number, number>();
  for (const finishedAt of finishedAts) {
    const year = yearOf(finishedAt);
    counts.set(year, (counts.get(year) ?? 0) + 1);
  }

  const first = Math.min(...counts.keys());
  const last = Math.max(yearOf(now), ...counts.keys());
  const years: PeriodValue[] = [];
  for (let year = first; year <= last; year++) {
    years.push({ key: String(year), label: String(year), longLabel: String(year), value: counts.get(year) ?? 0 });
  }
  return years;
}

export function pagesPerMonth(events: ReadingEvent[], now: Date, months = 12): PeriodValue[] {
  const totals = new Map<string, number>();
  for (const event of events) {
    const key = monthKeyOf(event.readAt);
    totals.set(key, (totals.get(key) ?? 0) + event.pages);
  }

  const [year, month] = monthKeyOf(now).split('-').map(Number);
  const result: PeriodValue[] = [];
  for (let i = months - 1; i >= 0; i--) {
    // Day 15 at noon UTC: far from any month edge, so the labels can't slip.
    const date = new Date(Date.UTC(year, month - 1 - i, 15, 12));
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
    result.push({
      key,
      label: shortMonthFormat.format(date),
      longLabel: longMonthFormat.format(date),
      // A month where corrections outweigh new reading shows nothing read.
      value: Math.max(0, totals.get(key) ?? 0),
    });
  }
  return result;
}

export function pagesInYear(events: ReadingEvent[], year: number): number {
  const total = events
    .filter((event) => yearOf(event.readAt) === year)
    .reduce((sum, event) => sum + event.pages, 0);
  return Math.max(0, total);
}

// Gridline values: 0 up to a clean top, in steps of 1, 2 or 5 × 10ⁿ, at most
// four intervals.
export function niceTicks(max: number): number[] {
  if (max <= 0) {
    return [0, 1];
  }

  let step = 1;
  for (let magnitude = 1; ; magnitude *= 10) {
    const found = [1, 2, 5].map((m) => m * magnitude).find((s) => Math.ceil(max / s) <= 4);
    if (found) {
      step = found;
      break;
    }
  }

  const intervals = Math.ceil(max / step);
  return Array.from({ length: intervals + 1 }, (_, i) => i * step);
}
