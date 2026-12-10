import type { BookMetadata } from '@/lib/types';
import { findGoogleBookByIsbn } from '@/lib/google-books';
import { findOpenLibraryBookByIsbn } from '@/lib/open-library';

// Nothing was found and at least one source could not be reached: "not found"
// would be a lie.
export class IsbnLookupUnavailableError extends Error {
  constructor() {
    super('ISBN lookup unavailable');
    this.name = 'IsbnLookupUnavailableError';
  }
}

// Google Books first, then Open Library. A source that fails counts as empty,
// unless the other one finds nothing either.
export async function findBookByIsbn(isbn13: string): Promise<BookMetadata | null> {
  let failed = false;

  try {
    const book = await findGoogleBookByIsbn(isbn13);
    if (book) return book;
  } catch {
    failed = true;
  }

  try {
    const book = await findOpenLibraryBookByIsbn(isbn13);
    if (book) return book;
  } catch {
    failed = true;
  }

  if (failed) throw new IsbnLookupUnavailableError();
  return null;
}
