import { describe, expect, it } from 'vitest';
import { firstIsbn } from './barcode';

describe('firstIsbn', () => {
  it('skips codes that are not ISBNs', () => {
    expect(firstIsbn(['3017620422003', '9782070612758'])).toBe('9782070612758');
  });
  it('returns null when no code is an ISBN', () => {
    expect(firstIsbn(['12345'])).toBeNull();
    expect(firstIsbn([])).toBeNull();
  });
});
