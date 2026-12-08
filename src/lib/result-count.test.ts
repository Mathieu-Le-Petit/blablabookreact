import { describe, expect, it } from 'vitest';
import { formatResultCount } from './result-count';

describe('formatResultCount', () => {
  it('uses the singular for one result and the plural above', () => {
    expect(formatResultCount(1)).toBe('1 résultat');
    expect(formatResultCount(20)).toBe('20 résultats');
  });
});
