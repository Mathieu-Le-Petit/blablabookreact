import { afterEach, describe, expect, it, vi } from 'vitest';
import { mapVolumeToBook, searchGoogleBooks } from './google-books';

describe('mapVolumeToBook', () => {
  it('maps a full Google Books volume to BookMetadata', () => {
    const volume = {
      id: 'abc123',
      volumeInfo: {
        title: 'Dune',
        authors: ['Frank Herbert'],
        description: 'A desert planet.',
        pageCount: 412,
        imageLinks: { thumbnail: 'http://example.com/dune.jpg' },
      },
    };

    expect(mapVolumeToBook(volume)).toEqual({
      googleBooksId: 'abc123',
      openLibraryId: null,
      isbn: null,
      title: 'Dune',
      authors: ['Frank Herbert'],
      coverUrl: 'https://example.com/dune.jpg',
      description: 'A desert planet.',
      pageCount: 412,
    });
  });

  it('fills in defaults when optional fields are missing', () => {
    const volume = { id: 'xyz789' };

    expect(mapVolumeToBook(volume)).toEqual({
      googleBooksId: 'xyz789',
      openLibraryId: null,
      isbn: null,
      title: 'Sans titre',
      authors: [],
      coverUrl: null,
      description: null,
      pageCount: null,
    });
  });

  it('treats a page count of 0 as unknown, as Google Books uses 0 when it has none', () => {
    const volume = { id: 'zero', volumeInfo: { title: 'Dune', pageCount: 0 } };

    expect(mapVolumeToBook(volume).pageCount).toBeNull();
  });
});

describe('searchGoogleBooks', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('puts French editions first and keeps the others in their order', async () => {
    const volume = (id: string, language: string) => ({ id, volumeInfo: { title: id, language } });
    const items = [volume('en-1', 'en'), volume('fr-1', 'fr'), volume('es-1', 'es'), volume('fr-2', 'fr')];
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ items }))));

    const results = await searchGoogleBooks('Dune');

    expect(results.map((book) => book.googleBooksId)).toEqual(['fr-1', 'fr-2', 'en-1', 'es-1']);
  });
});
