import { describe, expect, it } from 'vitest';
import { formatPercent, getProgressPercent } from './progress';

describe('getProgressPercent', () => {
  it('prefers the explicit percent when it is set', () => {
    expect(getProgressPercent({ progressPercent: 40, progressPages: 10, pageCount: 100 })).toBe(40);
  });

  it('derives the percent from pages read and page count', () => {
    expect(getProgressPercent({ progressPercent: null, progressPages: 103, pageCount: 412 })).toBe(25);
  });

  it('caps the derived percent at 100', () => {
    expect(getProgressPercent({ progressPercent: null, progressPages: 500, pageCount: 412 })).toBe(100);
  });

  it('returns null when there is nothing to compute from', () => {
    expect(getProgressPercent({ progressPercent: null, progressPages: 50, pageCount: null })).toBeNull();
    expect(getProgressPercent({ progressPercent: null, progressPages: null, pageCount: 300 })).toBeNull();
  });
});

describe('formatPercent', () => {
  it('formats a percent with a narrow no-break space', () => {
    expect(formatPercent(27)).toBe('27\u202F%');
  });
});
