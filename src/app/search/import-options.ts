import { STATS_TIME_ZONE } from '@/lib/stats';
import { SHELVES } from '@/lib/shelves';
import type { Shelf } from '@/lib/types';

// `readDate` is a day (YYYY-MM-DD) in Europe/Paris, or 'unknown' when the
// reader no longer knows when they finished the book.
export type ImportOptions = { shelf: Shelf; readDate?: string | 'unknown' };

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

function isRealDay(day: string): boolean {
  const match = DAY.exec(day);
  if (!match) return false;
  const [year, month, date] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const utc = new Date(Date.UTC(year, month - 1, date));
  return (
    utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === date
  );
}

export function validateImportOptions(options: ImportOptions, today: string): string | null {
  if (!SHELVES.includes(options.shelf)) {
    return 'Étagère inconnue.';
  }

  const { readDate } = options;

  if (options.shelf !== 'read') {
    return readDate === undefined
      ? null
      : 'Une date de lecture ne va qu’avec l’étagère « Lu ».';
  }

  if (readDate === undefined) {
    return 'Indiquez la date de lecture, ou cochez « Je ne sais plus ».';
  }
  if (readDate === 'unknown') {
    return null;
  }
  if (!isRealDay(readDate)) {
    return 'Cette date n’existe pas.';
  }
  if (readDate > today) {
    return 'La date de lecture ne peut pas être dans le futur.';
  }
  return null;
}

const dayFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: STATS_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function todayInParis(now: Date): string {
  const parts = Object.fromEntries(dayFormat.formatToParts(now).map((p) => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

const wallClockFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: STATS_TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
});

// Paris offset from UTC, in milliseconds, at the given instant.
function offsetAt(instant: number): number {
  const parts = Object.fromEntries(
    wallClockFormat.formatToParts(new Date(instant)).map((p) => [p.type, Number(p.value)])
  );
  const wallAsUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second
  );
  return wallAsUtc - Math.floor(instant / 1000) * 1000;
}

// The instant at which the given Paris day starts. Two passes, so that a day
// whose midnight sits next to a DST change still resolves correctly.
export function parisMidnight(day: string): string {
  const [year, month, date] = day.split('-').map(Number);
  const wall = Date.UTC(year, month - 1, date);
  const first = wall - offsetAt(wall);
  return new Date(wall - offsetAt(first)).toISOString();
}
