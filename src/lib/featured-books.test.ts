import { describe, expect, it } from 'vitest';
import { FEATURED_BOOKS, pickRandomBooks } from './featured-books';

describe('pickRandomBooks', () => {
  const books = ['a', 'b', 'c', 'd', 'e', 'f'];

  it('returns the requested number of different books from the list', () => {
    const picked = pickRandomBooks(books, 4);
    expect(picked).toHaveLength(4);
    expect(new Set(picked).size).toBe(4);
    picked.forEach((book) => expect(books).toContain(book));
  });

  it('uses the random source it is given', () => {
    expect(pickRandomBooks(books, 4, () => 0)).toEqual(pickRandomBooks(books, 4, () => 0));
    expect(pickRandomBooks(books, 4, () => 0)).not.toEqual(pickRandomBooks(books, 4, () => 0.99));
  });

  it('returns every book when asked for more than the list holds', () => {
    expect(pickRandomBooks(['a', 'b'], 4).sort()).toEqual(['a', 'b']);
  });

  it('does not change the list it is given', () => {
    const copy = [...books];
    pickRandomBooks(books, 4);
    expect(books).toEqual(copy);
  });
});

describe('FEATURED_BOOKS', () => {
  it('holds at least 24 books with unique ids', () => {
    expect(FEATURED_BOOKS.length).toBeGreaterThanOrEqual(24);
    expect(new Set(FEATURED_BOOKS.map((b) => b.googleBooksId)).size).toBe(FEATURED_BOOKS.length);
  });

  it('keeps initials together with no-break spaces, so « J. K. » never splits', () => {
    for (const book of FEATURED_BOOKS) {
      expect(book.author).not.toMatch(/\p{Lu}\.\u0020/u);
    }
  });

  it('gives every book a title, an author and an https Google Books cover', () => {
    for (const book of FEATURED_BOOKS) {
      expect(book.title.trim()).not.toBe('');
      expect(book.author.trim()).not.toBe('');
      expect(new URL(book.coverUrl).protocol).toBe('https:');
      expect(['books.google.com', 'books.googleusercontent.com']).toContain(new URL(book.coverUrl).hostname);
    }
  });
});
