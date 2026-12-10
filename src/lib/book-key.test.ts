import { describe, expect, it } from 'vitest';
import { bookKey } from '@/lib/book-key';

describe('bookKey', () => {
  it('keys a Google Books book by its Google id', () => {
    expect(bookKey({ googleBooksId: 'abc', openLibraryId: null })).toBe('google:abc');
  });

  it('keys an Open Library only book by its Open Library id', () => {
    expect(bookKey({ googleBooksId: null, openLibraryId: 'OL1M' })).toBe('openlibrary:OL1M');
  });
});
