import { afterEach, describe, expect, it, vi } from 'vitest';
import { findOpenLibraryBookByIsbn, mapOpenLibraryEdition } from './open-library';

const isbn = '9782070368228';
const url = `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`;

const edition = {
  key: '/books/OL7826547M',
  title: '1984',
  authors: [{ name: 'George Orwell', url: 'https://openlibrary.org/authors/OL118077A' }],
  number_of_pages: 438,
  cover: {
    small: 'http://covers.openlibrary.org/b/id/1-S.jpg',
    medium: 'http://covers.openlibrary.org/b/id/1-M.jpg',
    large: 'http://covers.openlibrary.org/b/id/1-L.jpg',
  },
  identifiers: {},
};

describe('mapOpenLibraryEdition', () => {
  it('maps a full edition', () => {
    expect(mapOpenLibraryEdition(edition, isbn)).toEqual({
      googleBooksId: null,
      openLibraryId: 'OL7826547M',
      isbn,
      title: '1984',
      authors: ['George Orwell'],
      coverUrl: 'https://covers.openlibrary.org/b/id/1-M.jpg',
      description: null,
      pageCount: 438,
    });
  });

  it('fills in defaults when pages and cover are missing', () => {
    const book = mapOpenLibraryEdition({ key: '/books/OL1M' }, isbn);

    expect(book).toMatchObject({
      openLibraryId: 'OL1M',
      title: 'Sans titre',
      authors: [],
      coverUrl: null,
      pageCount: null,
    });
  });

  it('falls back to identifiers.openlibrary when there is no key', () => {
    const book = mapOpenLibraryEdition({ title: 'X', identifiers: { openlibrary: ['OL9M'] } }, isbn);

    expect(book.openLibraryId).toBe('OL9M');
  });
});

describe('findOpenLibraryBookByIsbn', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the mapped edition and sends the User-Agent', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ [`ISBN:${isbn}`]: edition })));
    vi.stubGlobal('fetch', fetchMock);

    const book = await findOpenLibraryBookByIsbn(isbn);

    expect(book?.title).toBe('1984');
    expect(fetchMock.mock.calls[0][0]).toBe(url);
    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      headers: { 'User-Agent': 'BlaBlaBook (book tracker)' },
    });
  });

  it('returns null on an empty response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}')));

    expect(await findOpenLibraryBookByIsbn(isbn)).toBeNull();
  });

  it('returns null for an edition without an id, as it could not be stored', async () => {
    const noId = { title: 'X', identifiers: {} };
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ [`ISBN:${isbn}`]: noId })))
    );

    expect(await findOpenLibraryBookByIsbn(isbn)).toBeNull();
  });

  it('throws on an HTTP error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 500 })));

    await expect(findOpenLibraryBookByIsbn(isbn)).rejects.toThrow('500');
  });
});
