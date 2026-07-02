import { describe, expect, it } from 'vitest';
import { groupByShelf } from './shelves';
import type { UserBookWithBook } from './types';

function makeUserBook(overrides: Partial<UserBookWithBook>): UserBookWithBook {
  return {
    id: '1',
    userId: 'u1',
    bookId: 'b1',
    shelf: 'want_to_read',
    rating: null,
    review: null,
    progressPages: null,
    progressPercent: null,
    startedAt: null,
    finishedAt: null,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    book: {
      id: 'b1',
      googleBooksId: 'g1',
      title: 'Dune',
      authors: ['Frank Herbert'],
      coverUrl: null,
      description: null,
      pageCount: null,
    },
    ...overrides,
  };
}

describe('groupByShelf', () => {
  it('groups user books into their respective shelves', () => {
    const userBooks = [
      makeUserBook({ id: '1', shelf: 'want_to_read' }),
      makeUserBook({ id: '2', shelf: 'reading' }),
      makeUserBook({ id: '3', shelf: 'read' }),
      makeUserBook({ id: '4', shelf: 'reading' }),
    ];

    const grouped = groupByShelf(userBooks);

    expect(grouped.want_to_read.map((b) => b.id)).toEqual(['1']);
    expect(grouped.reading.map((b) => b.id)).toEqual(['2', '4']);
    expect(grouped.read.map((b) => b.id)).toEqual(['3']);
  });

  it('returns empty arrays for shelves with no books', () => {
    expect(groupByShelf([])).toEqual({ want_to_read: [], reading: [], read: [] });
  });
});
