import { describe, expect, it } from 'vitest';
import { toBookRow } from '@/app/search/book-row';
import type { BookMetadata } from '@/lib/types';

const base: BookMetadata = {
  googleBooksId: 'g1',
  openLibraryId: null,
  isbn: '9782070368228',
  title: 'Dune',
  authors: ['Frank Herbert'],
  coverUrl: null,
  description: null,
  pageCount: 412,
};

describe('toBookRow', () => {
  it('upserts a Google Books book on google_books_id, with its ISBN', () => {
    const { row, onConflict } = toBookRow(base);
    expect(onConflict).toBe('google_books_id');
    expect(row.google_books_id).toBe('g1');
    expect(row.isbn).toBe('9782070368228');
  });

  it('leaves isbn out when unknown so the upsert keeps a stored one', () => {
    const { row } = toBookRow({ ...base, isbn: null });
    expect('isbn' in row).toBe(false);
  });

  it('upserts an Open Library book on open_library_id', () => {
    const { row, onConflict } = toBookRow({ ...base, googleBooksId: null, openLibraryId: 'OL1M' });
    expect(onConflict).toBe('open_library_id');
    expect(row.open_library_id).toBe('OL1M');
    expect('google_books_id' in row).toBe(false);
  });
});
