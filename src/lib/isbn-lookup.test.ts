import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BookMetadata } from './types';

vi.mock('./google-books', () => ({ findGoogleBookByIsbn: vi.fn() }));
vi.mock('./open-library', () => ({ findOpenLibraryBookByIsbn: vi.fn() }));

import { findGoogleBookByIsbn } from './google-books';
import { findOpenLibraryBookByIsbn } from './open-library';
import { findBookByIsbn, IsbnLookupUnavailableError } from './isbn-lookup';

const isbn = '9782070368228';
const book = (title: string): BookMetadata => ({
  googleBooksId: null,
  openLibraryId: null,
  isbn,
  title,
  authors: [],
  coverUrl: null,
  description: null,
  pageCount: null,
});
const google = vi.mocked(findGoogleBookByIsbn);
const openLibrary = vi.mocked(findOpenLibraryBookByIsbn);

describe('findBookByIsbn', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('does not call Open Library when Google has the book', async () => {
    google.mockResolvedValue(book('google'));

    expect((await findBookByIsbn(isbn))?.title).toBe('google');
    expect(openLibrary).not.toHaveBeenCalled();
  });

  it('falls back to Open Library when Google has nothing', async () => {
    google.mockResolvedValue(null);
    openLibrary.mockResolvedValue(book('ol'));

    expect((await findBookByIsbn(isbn))?.title).toBe('ol');
  });

  it('falls back to Open Library when Google fails', async () => {
    google.mockRejectedValue(new Error('down'));
    openLibrary.mockResolvedValue(book('ol'));

    expect((await findBookByIsbn(isbn))?.title).toBe('ol');
  });

  it('throws IsbnLookupUnavailableError when Google fails and Open Library has nothing', async () => {
    google.mockRejectedValue(new Error('down'));
    openLibrary.mockResolvedValue(null);

    await expect(findBookByIsbn(isbn)).rejects.toBeInstanceOf(IsbnLookupUnavailableError);
  });

  it('throws IsbnLookupUnavailableError when Google has nothing and Open Library fails', async () => {
    google.mockResolvedValue(null);
    openLibrary.mockRejectedValue(new Error('down'));

    await expect(findBookByIsbn(isbn)).rejects.toBeInstanceOf(IsbnLookupUnavailableError);
  });

  it('returns null when both sources answer and neither has the book', async () => {
    google.mockResolvedValue(null);
    openLibrary.mockResolvedValue(null);

    expect(await findBookByIsbn(isbn)).toBeNull();
  });
});
