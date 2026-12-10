import { afterEach, describe, expect, it, vi } from 'vitest';
import { findGoogleBookByIsbn, mapVolumeToBook, searchGoogleBooks } from './google-books';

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

  it('fills the isbn from the ISBN_13 identifier', () => {
    const volume = {
      id: 'a',
      volumeInfo: {
        industryIdentifiers: [
          { type: 'ISBN_10', identifier: '207036822X' },
          { type: 'ISBN_13', identifier: '9782070368228' },
        ],
      },
    };

    expect(mapVolumeToBook(volume).isbn).toBe('9782070368228');
  });

  it('converts a lone ISBN_10 to an ISBN-13', () => {
    const volume = {
      id: 'b',
      volumeInfo: { industryIdentifiers: [{ type: 'ISBN_10', identifier: '207036822X' }] },
    };

    expect(mapVolumeToBook(volume).isbn).toBe('9782070368228');
  });

  it('leaves the isbn null when identifiers are not valid ISBNs', () => {
    const volume = {
      id: 'c',
      volumeInfo: { industryIdentifiers: [{ type: 'OTHER', identifier: 'PKEY:123' }] },
    };

    expect(mapVolumeToBook(volume).isbn).toBeNull();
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

describe('findGoogleBookByIsbn', () => {
  const isbn = '9782070368228'; // ISBN-10: 207036822X
  const base = 'https://www.googleapis.com/books/v1/volumes';
  const volume = (id: string, identifiers?: { type: string; identifier: string }[]) => ({
    id,
    volumeInfo: { title: id, ...(identifiers ? { industryIdentifiers: identifiers } : {}) },
  });
  const reply = (items?: unknown[]) => new Response(JSON.stringify(items ? { items } : {}));

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('returns the isbn: hit that carries the ISBN, with the isbn set', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(reply([volume('right', [{ type: 'ISBN_13', identifier: isbn }])]));
    vi.stubGlobal('fetch', fetchMock);

    const book = await findGoogleBookByIsbn(isbn);

    expect(book?.googleBooksId).toBe('right');
    expect(book?.isbn).toBe(isbn);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(`${base}?q=isbn%3A${isbn}&maxResults=20`);
  });

  it('appends the API key when one is set', async () => {
    vi.stubEnv('GOOGLE_BOOKS_API_KEY', 'secret');
    const fetchMock = vi
      .fn()
      .mockResolvedValue(reply([volume('right', [{ type: 'ISBN_13', identifier: isbn }])]));
    vi.stubGlobal('fetch', fetchMock);

    await findGoogleBookByIsbn(isbn);

    expect(fetchMock.mock.calls[0][0]).toBe(`${base}?q=isbn%3A${isbn}&maxResults=20&key=secret`);
  });

  it('never keeps a volume that lists only other ISBNs, and returns null when the plain query finds nothing', async () => {
    const other = volume('other', [{ type: 'ISBN_13', identifier: '9780141036144' }]);
    const fetchMock = vi.fn().mockResolvedValueOnce(reply([other])).mockResolvedValueOnce(reply());
    vi.stubGlobal('fetch', fetchMock);

    expect(await findGoogleBookByIsbn(isbn)).toBeNull();
    expect(fetchMock.mock.calls[1][0]).toBe(`${base}?q=${isbn}&maxResults=20`);
  });

  it('falls back to the plain query and keeps only the volume carrying the ISBN', async () => {
    const wrong = volume('jour-de-courage', [{ type: 'ISBN_13', identifier: '9782246000000' }]);
    const right = volume('right', [{ type: 'ISBN_13', identifier: isbn }]);
    const fetchMock = vi.fn().mockResolvedValueOnce(reply()).mockResolvedValueOnce(reply([wrong, right]));
    vi.stubGlobal('fetch', fetchMock);

    const book = await findGoogleBookByIsbn(isbn);

    expect(book?.googleBooksId).toBe('right');
    expect(book?.isbn).toBe(isbn);
  });

  it('does not accept a volume without identifiers from the plain query', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(reply())
      .mockResolvedValueOnce(reply([volume('bare')]));
    vi.stubGlobal('fetch', fetchMock);

    expect(await findGoogleBookByIsbn(isbn)).toBeNull();
  });

  it('accepts an isbn: hit with no industryIdentifiers', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reply([volume('bare')])));

    expect((await findGoogleBookByIsbn(isbn))?.googleBooksId).toBe('bare');
  });

  it('prefers a volume carrying the ISBN over an earlier one without identifiers', async () => {
    const right = volume('right', [{ type: 'ISBN_13', identifier: isbn }]);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reply([volume('bare'), right])));

    expect((await findGoogleBookByIsbn(isbn))?.googleBooksId).toBe('right');
  });

  it('matches through the ISBN_10', async () => {
    const tenOnly = volume('ten', [{ type: 'ISBN_10', identifier: '207036822X' }]);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reply([tenOnly])));

    expect((await findGoogleBookByIsbn(isbn))?.googleBooksId).toBe('ten');
  });

  it('throws on an HTTP error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })));

    await expect(findGoogleBookByIsbn(isbn)).rejects.toThrow('503');
  });

  it('lets a network failure propagate', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('network down')));

    await expect(findGoogleBookByIsbn(isbn)).rejects.toThrow('network down');
  });
});
