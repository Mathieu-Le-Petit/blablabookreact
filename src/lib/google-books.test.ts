import { describe, expect, it } from 'vitest';
import { mapVolumeToBook } from './google-books';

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
      title: 'Untitled',
      authors: [],
      coverUrl: null,
      description: null,
      pageCount: null,
    });
  });
});
