import { describe, expect, it } from 'vitest';
import { toSecureCoverUrl } from './covers';

describe('toSecureCoverUrl', () => {
  it('upgrades Google Books http thumbnails to https', () => {
    expect(toSecureCoverUrl('http://books.google.com/books/content?id=abc')).toBe(
      'https://books.google.com/books/content?id=abc'
    );
  });

  it('leaves https URLs untouched', () => {
    expect(toSecureCoverUrl('https://books.google.com/x.jpg')).toBe('https://books.google.com/x.jpg');
  });

  it('returns null for a missing cover', () => {
    expect(toSecureCoverUrl(null)).toBeNull();
  });
});
