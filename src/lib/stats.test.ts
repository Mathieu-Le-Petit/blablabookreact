import { describe, expect, it } from 'vitest';
import {
  booksReadPerYear,
  formatCount,
  formatPages,
  monthKeyOf,
  niceTicks,
  pagesInYear,
  pagesPerMonth,
  yearOf,
} from './stats';

describe('yearOf and monthKeyOf', () => {
  it('count in Paris time, not UTC', () => {
    // 23:30 UTC on 31 December is already 1 January in Paris.
    expect(yearOf('2025-12-31T23:30:00Z')).toBe(2026);
    expect(monthKeyOf('2025-12-31T23:30:00Z')).toBe('2026-01');
    expect(monthKeyOf('2026-06-30T21:59:00Z')).toBe('2026-06');
    expect(monthKeyOf('2026-06-30T22:00:00Z')).toBe('2026-07');
  });
});

describe('booksReadPerYear', () => {
  const now = new Date('2026-12-09T12:00:00Z');

  it('runs from the first year with a book to this year, empty years at 0', () => {
    const years = booksReadPerYear(
      ['2023-05-01T10:00:00Z', '2025-01-02T10:00:00Z', '2025-08-02T10:00:00Z'],
      now
    );
    expect(years.map((y) => [y.label, y.value])).toEqual([
      ['2023', 1],
      ['2024', 0],
      ['2025', 2],
      ['2026', 0],
    ]);
  });

  it('is empty when no book is dated', () => {
    expect(booksReadPerYear([], now)).toEqual([]);
  });
});

describe('pagesPerMonth', () => {
  const now = new Date('2026-12-09T12:00:00Z');

  it('covers the last 12 months, this one last, empty months at 0', () => {
    const months = pagesPerMonth([], now);
    expect(months).toHaveLength(12);
    expect(months[0]).toMatchObject({ key: '2026-01', label: 'janv.', longLabel: 'janvier 2026', value: 0 });
    expect(months[11]).toMatchObject({ key: '2026-12', label: 'déc.', longLabel: 'décembre 2026', value: 0 });
  });

  it('sums each month, nets corrections, and ignores months outside the window', () => {
    const months = pagesPerMonth(
      [
        { pages: 120, readAt: '2026-11-03T10:00:00Z' },
        { pages: -20, readAt: '2026-11-20T10:00:00Z' },
        { pages: 50, readAt: '2026-12-01T10:00:00Z' },
        { pages: 999, readAt: '2025-12-15T10:00:00Z' },
      ],
      now
    );
    expect(months.find((m) => m.key === '2026-11')?.value).toBe(100);
    expect(months.find((m) => m.key === '2026-12')?.value).toBe(50);
    expect(months.reduce((total, m) => total + m.value, 0)).toBe(150);
  });

  it('shows a month whose corrections outweigh its reading as 0', () => {
    const months = pagesPerMonth([{ pages: -80, readAt: '2026-10-03T10:00:00Z' }], now);
    expect(months.find((m) => m.key === '2026-10')?.value).toBe(0);
  });

  it('crosses a year boundary', () => {
    const months = pagesPerMonth([], new Date('2026-02-10T12:00:00Z'));
    expect(months[0].key).toBe('2025-03');
    expect(months[11].key).toBe('2026-02');
  });
});

describe('pagesInYear', () => {
  it('sums one year in Paris time, never below 0', () => {
    const events = [
      { pages: 300, readAt: '2026-03-01T10:00:00Z' },
      { pages: 40, readAt: '2025-12-31T23:30:00Z' }, // already 2026 in Paris
      { pages: 500, readAt: '2025-06-01T10:00:00Z' },
    ];
    expect(pagesInYear(events, 2026)).toBe(340);
    expect(pagesInYear([{ pages: -10, readAt: '2026-03-01T10:00:00Z' }], 2026)).toBe(0);
  });
});

describe('niceTicks', () => {
  it('rounds the top up to a clean step, with at most 4 intervals', () => {
    expect(niceTicks(0)).toEqual([0, 1]);
    expect(niceTicks(1)).toEqual([0, 1]);
    expect(niceTicks(3)).toEqual([0, 1, 2, 3]);
    expect(niceTicks(7)).toEqual([0, 2, 4, 6, 8]);
    expect(niceTicks(430)).toEqual([0, 200, 400, 600]);
    expect(niceTicks(1000)).toEqual([0, 500, 1000]);
    expect(niceTicks(1234)).toEqual([0, 500, 1000, 1500]);
  });
});

describe('formatCount', () => {
  // Not Intl: Node and browsers disagree on 4-digit numbers, and the chart
  // renders on the server, then hydrates in the browser.
  it('groups digits from 10 000, with a narrow no-break space', () => {
    expect(formatCount(950)).toBe('950');
    expect(formatCount(1500)).toBe('1500');
    expect(formatCount(12345)).toBe('12\u202F345');
    expect(formatCount(1234567)).toBe('1\u202F234\u202F567');
  });
});

describe('formatPages', () => {
  it('uses the singular for 0 and 1, like formatBookCount', () => {
    expect(formatPages(0)).toBe('0 page');
    expect(formatPages(1)).toBe('1 page');
    expect(formatPages(1500)).toBe('1500 pages');
  });
});
